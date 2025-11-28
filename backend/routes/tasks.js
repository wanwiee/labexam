// routes/tasks.js
module.exports = (io, JWT_SECRET) => {
  const express = require("express");
  const router = express.Router();
  const jwt = require("jsonwebtoken");
  const Task = require("../models/Task");

  // Middleware to verify JWT token
  router.use((req, res, next) => {
    const authHeader = req.headers.authorization;
    
    // Check if token exists
    if (!authHeader) {
      return res.status(401).json({ message: "No token provided" });
    }

    // Extract token from "Bearer <token>"
    const token = authHeader.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Invalid token format" });
    }

    try {
      // Verify token
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return res.status(401).json({ message: "Token expired. Please login again." });
      }
      return res.status(401).json({ message: "Invalid token" });
    }
  });

  // GET all tasks
  router.get("/", async (req, res) => {
    try {
      const tasks = await Task.find();
      res.json(tasks);
    } catch (err) {
      console.error("Error fetching tasks:", err);
      res.status(500).json({ message: "Error fetching tasks" });
    }
  });

  // GET single task by ID
  router.get("/:id", async (req, res) => {
    try {
      const task = await Task.findById(req.params.id);
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      res.json(task);
    } catch (err) {
      console.error("Error fetching task:", err);
      res.status(500).json({ message: "Error fetching task" });
    }
  });

  // CREATE new task
  router.post("/", async (req, res) => {
    const { title, sport, status } = req.body;
    
    // Validation
    if (!title || !sport) {
      return res.status(400).json({ message: "Title and sport are required" });
    }

    try {
      const task = new Task({ 
        title, 
        sport, 
        status: status || "pending",
        userId: req.user.id // Associate task with user
      });
      await task.save();

      // Emit real-time update to all connected clients
      io.emit("update_tasks");
      res.json(task);
    } catch (err) {
      console.error("Error creating task:", err);
      res.status(500).json({ message: "Error creating task" });
    }
  });

  // UPDATE task (status, title, or sport)
  router.put("/:id", async (req, res) => {
    const { status, title, sport } = req.body;
    
    try {
      // Build update object
      const updateData = {};
      if (status) updateData.status = status;
      if (title) updateData.title = title;
      if (sport) updateData.sport = sport;

      // Check if there's something to update
      if (Object.keys(updateData).length === 0) {
        return res.status(400).json({ message: "Nothing to update" });
      }

      // Update and return new document
      const task = await Task.findByIdAndUpdate(
        req.params.id, 
        updateData, 
        { new: true, runValidators: true }
      );

      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }
      
      // Emit real-time update
      io.emit("update_tasks");
      res.json(task);
    } catch (err) {
      console.error("Error updating task:", err);
      res.status(500).json({ message: "Error updating task" });
    }
  });

  // DELETE task
  router.delete("/:id", async (req, res) => {
    try {
      const task = await Task.findByIdAndDelete(req.params.id);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      // Emit real-time update
      io.emit("update_tasks");
      res.json({ message: "Task deleted successfully" });
    } catch (err) {
      console.error("Error deleting task:", err);
      res.status(500).json({ message: "Error deleting task" });
    }
  });

  return router;
};

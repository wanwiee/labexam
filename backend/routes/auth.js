const express = require("express");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

module.exports = (JWT_SECRET) => {
  const router = express.Router();

  // REGISTER - with password hashing
  router.post("/register", async (req, res) => {
    const { username, password } = req.body;
    
    // Validation
    if (!username || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }
    
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    try {
      // Check if user already exists
      const exists = await User.findOne({ username });
      if (exists) {
        return res.status(400).json({ message: "Username already taken" });
      }

      // Hash password with salt
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create new user
      const user = new User({ 
        username, 
        password: hashedPassword 
      });
      
      await user.save();
      res.json({ message: "Registration successful! Please login." });
    } catch (err) {
      console.error("Registration error:", err);
      res.status(500).json({ message: "Server error" });
    }
  });

  // LOGIN - with password comparison
  router.post("/login", async (req, res) => {
    const { username, password } = req.body;
    
    // Validation
    if (!username || !password) {
      return res.status(400).json({ message: "Please fill all fields" });
    }

    try {
      // Find user
      const user = await User.findOne({ username });
      if (!user) {
        return res.status(400).json({ message: "User not found" });
      }

      // Compare passwords
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: "Invalid password" });
      }

      // Generate JWT token (valid for 7 days)
      const token = jwt.sign(
        { id: user._id, username: user.username }, 
        JWT_SECRET,
        { expiresIn: "7d" }
      );
      
      res.json({ 
        message: "Login successful",
        token,
        user: { id: user._id, username: user.username }
      });
    } catch (err) {
      console.error("Login error:", err);
      res.status(500).json({ message: "Server error" });
    }
  });

  return router;
};

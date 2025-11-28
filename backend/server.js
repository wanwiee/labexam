// backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");
const socketio = require("socket.io");

// HARDCODED VALUES
const PORT = 5000;
const MONGO_URI = "mongodb://127.0.0.1:27017/SportsApp";
const JWT_SECRET = "secret123";

// IMPORT ROUTES
const authRoutes = require("./routes/auth");
const tasksRoutesFactory = require("./routes/tasks");

const app = express();
const server = http.createServer(app);

// SOCKET.IO
const io = socketio(server, {
  cors: { origin: ["http://localhost:3000", "http://localhost:3003"], methods: ["GET","POST","PUT","DELETE"] }
});

// MIDDLEWARE
app.use(cors({ origin: ["http://localhost:3000", "http://localhost:3003"], credentials: true }));
app.use(express.json());

// ROUTES
app.use("/auth", authRoutes(JWT_SECRET));
app.use("/tasks", tasksRoutesFactory(io, JWT_SECRET));

// TEST ROUTE
app.get("/", (req, res) => res.send("API Running"));

// --- MONGOOSE CONNECTION ---
mongoose.connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");

    // START SERVER ONLY AFTER DB CONNECTS
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error("MongoDB connection failed:", err);
    process.exit(1); // stop server if DB fails
  });

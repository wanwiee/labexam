const mongoose = require("mongoose");

const TaskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  sport: { type: String, required: true },
  status: { type: String, default: "pending" }
});

module.exports = mongoose.model("Task", TaskSchema);

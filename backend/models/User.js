const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  email: { type: String, sparse: true }, // For OAuth
  googleId: { type: String, sparse: true } // For Google OAuth
});

module.exports = mongoose.model("User", UserSchema);

const mongoose = require("mongoose");

module.exports = async () => {
  try {
    await mongoose.connect("mongodb://127.0.0.1:27017/SportsApp");
    console.log("MongoDB Connected");
  } catch (error) {
    console.error(error);
  }
};

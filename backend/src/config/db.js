const mongoose = require("mongoose");
const { mongodbUri } = require("./env");

const connectDb = async () => {
  mongoose.set("strictQuery", true);
  await mongoose.connect(mongodbUri);
  console.log("MongoDB connected");
};

module.exports = { connectDb };

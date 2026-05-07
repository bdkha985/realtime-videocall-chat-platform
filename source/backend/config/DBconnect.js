const mongoose = require('mongoose');
const dns = require('dns');
require('dotenv').config();

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectDB = async () => {
  try {

    if (mongoose.connection.readyState >= 1) return;

    const conn = await mongoose.connect(process.env.MONGO_URI);

    console.log(` MongoDB Connected: ${conn.connection.host}`);

    const seedData = require('./seed');
    await seedData();

    mongoose.connection.on("error", (err) => {
      console.log("MongoDB error:", err);
    });

    mongoose.connection.on("disconnected", () => {
      console.log(" MongoDB disconnected. Đang chờ kết nối lại...");
    });

  } catch (error) {
    console.log(" Lỗi kết nối MongoDB!");
    console.error(error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
connectDB();

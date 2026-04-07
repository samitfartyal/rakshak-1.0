const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`📦 MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`⚠️ MongoDB not available - running in demo mode`);
    console.warn(`   Install MongoDB or use Atlas to enable data storage`);
  }
};

module.exports = connectDB;

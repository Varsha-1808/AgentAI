const mongoose = require('mongoose');

const connectDB = async () => {
  if (process.env.DEMO_MODE === 'true') {
    console.log('Running in DEMO MODE - Skipping MongoDB connection');
    return;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;

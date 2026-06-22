const mongoose = require('mongoose');

/**
 * Establishes a single shared connection to MongoDB using Mongoose.
 * Fails fast and loudly if MONGO_URI is missing or unreachable, since
 * nothing in this app can function without the database.
 */
async function connectDB() {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    console.error('MONGO_URI is not set. Add it to your .env file.');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
}

module.exports = connectDB;

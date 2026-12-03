const mongoose = require('mongoose');

function connectDB(uri) {
  if (!uri) return Promise.reject(new Error('Thiếu MONGODB_URI'));
  return mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 5 });
}

module.exports = { connectDB };

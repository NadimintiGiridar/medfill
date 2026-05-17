const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: String,
  password: String
}, { timestamps: true }); // Enables createdAt

module.exports = mongoose.model('User', userSchema);

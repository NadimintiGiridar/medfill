const mongoose = require('mongoose');

const medicineSchema = new mongoose.Schema({
  userId: String,              // To link medicine to the user
  name: String,
  time: String,  
  date: String,              // Store time as string like "08:00"
  taken: { type: Boolean, default: false }
});

module.exports = mongoose.model('Medicine', medicineSchema);

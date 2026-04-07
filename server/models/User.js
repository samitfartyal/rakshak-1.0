const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  emergencyContact: {
    type: String,
    required: true
  },
  voiceDetection: {
    type: Boolean,
    default: true
  },
  shakeDetection: {
    type: Boolean,
    default: true
  },
  tapCount: {
    type: Number,
    default: 4
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);

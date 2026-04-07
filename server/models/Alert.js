const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  userName: {
    type: String,
    default: 'Anonymous'
  },
  latitude: {
    type: Number,
    required: true
  },
  longitude: {
    type: Number,
    required: true
  },
  address: {
    type: String,
    default: ''
  },
  triggerType: {
    type: String,
    enum: ['tap', 'shake', 'manual'],
    default: 'manual'
  },
  status: {
    type: String,
    enum: ['triggered', 'acknowledged', 'resolved'],
    default: 'triggered'
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Alert', alertSchema);

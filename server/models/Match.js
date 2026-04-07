const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema({
  missingChildId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MissingChild',
    required: true
  },
  foundChildId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FoundChild',
    required: true
  },
  similarityScore: {
    type: Number,
    required: true
  },
  matchDetails: {
    faceCoordinates: String,
    confidence: Number,
    matchedImages: [String]
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Rejected', 'Expired'],
    default: 'Pending'
  },
  notificationSent: {
    parent: { type: Boolean, default: false },
    finder: { type: Boolean, default: false }
  },
  parentContacted: {
    type: Boolean,
    default: false
  },
  finderContacted: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  confirmedAt: {
    type: Date
  }
});

matchSchema.index({ missingChildId: 1, foundChildId: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);

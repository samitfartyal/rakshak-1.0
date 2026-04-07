const mongoose = require('mongoose');

const foundChildSchema = new mongoose.Schema({
  caseId: {
    type: String,
    required: true,
    unique: true
  },
  images: [{
    type: String
  }],
  approximateAge: {
    type: Number
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Unknown', 'Other']
  },
  foundLocation: {
    address: String,
    latitude: Number,
    longitude: Number
  },
  timeFound: {
    type: Date,
    default: Date.now
  },
  condition: {
    type: String,
    enum: ['Safe', 'Needs Medical Attention', 'Distressed', 'Unknown'],
    default: 'Unknown'
  },
  finderName: {
    type: String,
    required: true
  },
  finderPhone: {
    type: String,
    required: true
  },
  finderEmail: {
    type: String
  },
  additionalNotes: {
    type: String
  },
  matchedWith: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MissingChild'
  },
  status: {
    type: String,
    enum: ['Active', 'Matched', 'Closed'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

foundChildSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('FoundChild', foundChildSchema);

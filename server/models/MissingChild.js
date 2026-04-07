const mongoose = require('mongoose');

const missingChildSchema = new mongoose.Schema({
  caseId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  age: {
    type: Number,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
    required: true
  },
  images: [{
    type: String
  }],
  lastSeenLocation: {
    address: String,
    latitude: Number,
    longitude: Number
  },
  dateMissing: {
    type: Date,
    required: true
  },
  clothingDescription: {
    type: String
  },
  uniqueIdentifiers: {
    type: String
  },
  parentName: {
    type: String,
    required: true
  },
  phoneNumber: {
    type: String,
    required: true
  },
  alternateContact: {
    type: String
  },
  address: {
    type: String
  },
  additionalNotes: {
    type: String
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

missingChildSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('MissingChild', missingChildSchema);

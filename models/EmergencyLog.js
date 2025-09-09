const mongoose = require('mongoose');

const emergencyLogSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  location: {
    type: String
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high', 'emergency'],
    default: 'emergency'
  },
  status: {
    type: String,
    enum: ['pending', 'dispatched', 'resolved'],
    default: 'pending'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('EmergencyLog', emergencyLogSchema);

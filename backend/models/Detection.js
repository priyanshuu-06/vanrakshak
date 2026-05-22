const mongoose = require('mongoose');

const detectionSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['fire', 'poaching'],
    required: true,
  },
  detected: {
    type: Boolean,
    required: true,
  },
  value: {
    type: Number,
    required: true,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

// Index for fast queries
detectionSchema.index({ timestamp: -1 });
detectionSchema.index({ type: 1, timestamp: -1 });

module.exports = mongoose.model('Detection', detectionSchema);

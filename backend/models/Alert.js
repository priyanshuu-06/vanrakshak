/**
 * Alert model — matches exactly what node2_gateway.py saves to
 * forest_watch.alerts collection on the Raspberry Pi.
 */
const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema(
  {
    received_at:  { type: Date,   default: Date.now },
    node_id:      { type: String, default: 'UNKNOWN' },
    sender_ts:    { type: String, default: '' },
    fire:         { type: Boolean, default: false },
    poaching:     { type: Boolean, default: false },
    sensor_fire:  { type: Boolean, default: false },
    model_fire:   { type: Boolean, default: false },
    rssi_dbm:     { type: Number,  default: 0 },
    alert_type:   {
      type: String,
      enum: ['FIRE', 'POACHING', 'FIRE_AND_POACHING', 'OK'],
      default: 'OK',
    },
    raw_payload:  { type: String, default: '' },
  },
  {
    // The Pi saves to 'alerts' collection
    collection: 'alerts',
  }
);

alertSchema.index({ received_at: -1 });
alertSchema.index({ alert_type: 1, received_at: -1 });

// This model is registered on the gateway connection, not the default one
// Export the schema so we can attach it to the right connection
module.exports = alertSchema;

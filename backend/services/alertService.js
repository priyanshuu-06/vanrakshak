/**
 * alertService.js
 * Watches forest_watch.alerts for new FIRE / POACHING detections
 * and triggers a Twilio phone call + SMS to the ranger.
 */
const twilio = require('twilio');
const { getGatewayConn } = require('../db');
const alertSchema = require('../models/Alert');

const TWILIO_SID   = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const FROM_NUMBER  = process.env.TWILIO_FROM_NUMBER;
const TO_NUMBER    = process.env.ALERT_TO_NUMBER;

// Track last alerted document ID to avoid duplicate calls
let lastAlertedId = null;
let twilioClient  = null;

function initTwilio() {
  if (!TWILIO_SID || !TWILIO_TOKEN || TWILIO_SID === 'your_account_sid_here') {
    console.warn('⚠️  Twilio not configured — call alerts disabled.');
    console.warn('   Add TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM_NUMBER, ALERT_TO_NUMBER to .env');
    return false;
  }
  twilioClient = twilio(TWILIO_SID, TWILIO_TOKEN);
  console.log('✅ Twilio call alerts enabled');
  return true;
}

async function makeCall(alertType, nodeId, rssi) {
  if (!twilioClient) return;

  const message = alertType === 'FIRE'
    ? `Vanrakshak Forest Alert. Fire detected at node ${nodeId}. Signal strength ${rssi} dBm. Immediate action required.`
    : alertType === 'POACHING'
    ? `Vanrakshak Forest Alert. Poaching activity detected at node ${nodeId}. Signal strength ${rssi} dBm. Rangers please respond.`
    : `Vanrakshak Forest Alert. Fire and poaching detected simultaneously at node ${nodeId}. Emergency response required.`;

  try {
    // Make voice call
    const call = await twilioClient.calls.create({
      twiml: `<Response><Say voice="alice" language="en-IN">${message}</Say><Pause length="1"/><Say voice="alice" language="en-IN">${message}</Say></Response>`,
      to:   TO_NUMBER,
      from: FROM_NUMBER,
    });
    console.log(`📞 Call initiated: ${call.sid} → ${TO_NUMBER}`);

    // Also send SMS
    const sms = await twilioClient.messages.create({
      body: `🚨 VANRAKSHAK ALERT\nType: ${alertType}\nNode: ${nodeId}\nRSSI: ${rssi} dBm\nTime: ${new Date().toLocaleString()}`,
      to:   TO_NUMBER,
      from: FROM_NUMBER,
    });
    console.log(`📱 SMS sent: ${sms.sid}`);

  } catch (err) {
    console.error('❌ Twilio error:', err.message);
  }
}

/**
 * Poll the gateway DB every 5 seconds for new alerts.
 * Only triggers a call if the alert is new (not seen before)
 * and is FIRE, POACHING, or FIRE_AND_POACHING.
 */
function startAlertWatcher() {
  const ready = initTwilio();
  if (!ready) return;

  // On startup — mark the latest existing alert as already seen
  // This prevents calling for old data every time the server restarts
  setTimeout(async () => {
    try {
      const conn = getGatewayConn();
      if (!conn) return;
      let Alert;
      try { Alert = conn.model('Alert'); }
      catch { Alert = conn.model('Alert', alertSchema); }
      const latest = await Alert.findOne().sort({ received_at: -1 }).lean();
      if (latest) {
        lastAlertedId = latest._id.toString();
        console.log(`ℹ️  Alert watcher: marked existing alert as seen (${lastAlertedId})`);
      }
    } catch (e) { /* ignore */ }
  }, 2000);

  setInterval(async () => {
    try {
      const conn = getGatewayConn();
      if (!conn) return;

      let Alert;
      try { Alert = conn.model('Alert'); }
      catch { Alert = conn.model('Alert', alertSchema); }

      const latest = await Alert.findOne({
        alert_type: { $in: ['FIRE', 'POACHING', 'FIRE_AND_POACHING'] },
      }).sort({ received_at: -1 }).lean();

      if (!latest) return;

      const id = latest._id.toString();
      if (id === lastAlertedId) return; // already called for this alert

      // Only call if alert arrived in the last 30 seconds
      const ageMs = Date.now() - new Date(latest.received_at).getTime();
      if (ageMs > 30 * 1000) {
        lastAlertedId = id; // mark as seen without calling
        return;
      }

      lastAlertedId = id;
      console.log(`🚨 New alert detected: ${latest.alert_type} from ${latest.node_id}`);
      await makeCall(latest.alert_type, latest.node_id, latest.rssi_dbm);

    } catch (err) {
      console.error('Alert watcher error:', err.message);
    }
  }, 5000);
}

module.exports = { startAlertWatcher };

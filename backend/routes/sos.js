const express = require('express');
const router  = express.Router();

// POST /api/sos — manual SOS trigger from dashboard
router.post('/sos', async (req, res) => {
  try {
    const { triggeredBy, message } = req.body;
    console.log(`🚨 SOS triggered by: ${triggeredBy || 'unknown'}`);

    // Import and call Twilio directly
    const twilio = require('twilio');
    const sid   = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from  = process.env.TWILIO_FROM_NUMBER;
    const to    = process.env.ALERT_TO_NUMBER;

    if (!sid || sid === 'your_account_sid_here' || !from || !to) {
      console.warn('Twilio not configured — SOS logged only');
      return res.json({ success: true, called: false, message: 'SOS logged. Twilio not configured.' });
    }

    const client = twilio(sid, token);

    const sosMessage = 'Emergency SOS alert from Vanrakshak Forest Guard. Fire has been detected. Immediate response required. This is an emergency.';

    const [call, sms] = await Promise.all([
      client.calls.create({
        twiml: `<Response><Say voice="alice" language="en-IN">${sosMessage}</Say><Pause length="1"/><Say voice="alice" language="en-IN">${sosMessage}</Say></Response>`,
        to, from,
      }),
      client.messages.create({
        body: `🚨 SOS ALERT — Vanrakshak\nFire detected!\nTriggered by: ${triggeredBy || 'Forest Guard'}\nTime: ${new Date().toLocaleString('en-IN')}\nImmediate action required.`,
        to, from,
      }),
    ]);

    console.log(`📞 SOS Call: ${call.sid}`);
    console.log(`📱 SOS SMS:  ${sms.sid}`);

    res.json({ success: true, called: true, callSid: call.sid, smsSid: sms.sid });
  } catch (err) {
    console.error('SOS error:', err.message);
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;

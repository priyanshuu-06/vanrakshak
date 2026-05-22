const express = require('express');
const router = express.Router();
const alertSchema = require('../models/Alert');
const { getGatewayConn } = require('../db');

/**
 * Returns the Alert model bound to the gateway connection (forest_watch.alerts).
 * Falls back to creating a connection directly if gateway conn is null.
 */
function getAlertModel() {
  const conn = getGatewayConn();
  if (!conn) return null;
  try {
    return conn.model('Alert');
  } catch {
    return conn.model('Alert', alertSchema);
  }
}

/**
 * Normalize a gateway Alert document into the shape the frontend expects:
 * { type, detected, value, timestamp, rssi, nodeId, alertType }
 */
function normalizeAlert(doc) {
  // Determine primary type — if both fire+poaching, prefer fire
  const type = doc.fire ? 'fire' : 'poaching';
  const detected = doc.fire || doc.poaching;
  // Use rssi_dbm as the "value" metric (meaningful sensor reading)
  const value = doc.rssi_dbm ?? 0;
  return {
    _id:        doc._id,
    type,
    detected,
    value,
    timestamp:  doc.received_at,
    rssi:       doc.rssi_dbm,
    nodeId:     doc.node_id,
    alertType:  doc.alert_type,
    sensorFire: doc.sensor_fire,
    modelFire:  doc.model_fire,
    rawPayload: doc.raw_payload,
  };
}

// ─────────────────────────────────────────────────────────────
// POST /api/data — manual ingest (for testing without Pi)
// ─────────────────────────────────────────────────────────────
router.post('/data', async (req, res) => {
  try {
    const { type, detected, value, timestamp } = req.body;

    if (!type || detected === undefined || value === undefined) {
      return res.status(400).json({ error: 'Missing required fields: type, detected, value' });
    }
    if (!['fire', 'poaching'].includes(type)) {
      return res.status(400).json({ error: 'type must be "fire" or "poaching"' });
    }

    const Alert = getAlertModel();
    const dbMode = req.app.get('dbMode');

    const alertDoc = {
      received_at: timestamp ? new Date(timestamp) : new Date(),
      node_id:     'MANUAL',
      fire:        type === 'fire'     ? Boolean(detected) : false,
      poaching:    type === 'poaching' ? Boolean(detected) : false,
      rssi_dbm:    Number(value),
      alert_type:  detected ? type.toUpperCase() : 'OK',
      raw_payload: JSON.stringify(req.body),
    };

    let saved;
    if (Alert) {
      saved = await new Alert(alertDoc).save();
    } else if (dbMode === 'mongo') {
      const Detection = require('../models/Detection');
      saved = await new Detection({
        type,
        detected: Boolean(detected),
        value: Number(value),
        timestamp: alertDoc.received_at,
      }).save();
    } else {
      const MemStore = require('../memoryStore');
      saved = await MemStore.save({ type, detected: Boolean(detected), value: Number(value), timestamp: alertDoc.received_at });
    }

    res.status(201).json({ success: true, data: saved });
  } catch (err) {
    console.error('POST /api/data error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/logs — paginated detection log
// ─────────────────────────────────────────────────────────────
router.get('/logs', async (req, res) => {
  try {
    const limit  = Math.min(parseInt(req.query.limit) || 50, 200);
    const type   = req.query.type; // 'fire' | 'poaching' | undefined
    const Alert  = getAlertModel();
    const dbMode = req.app.get('dbMode');

    let logs = [];

    if (Alert) {
      // Build query from gateway schema
      let query = {};
      if (type === 'fire')     query = { fire: true };
      if (type === 'poaching') query = { poaching: true };

      const docs = await Alert.find(query)
        .sort({ received_at: -1 })
        .limit(limit)
        .lean();

      logs = docs.map(normalizeAlert);

    } else if (dbMode === 'mongo') {
      const Detection = require('../models/Detection');
      const q = type ? { type } : {};
      const docs = await Detection.find(q).sort({ timestamp: -1 }).limit(limit).lean();
      logs = docs;
    } else {
      const MemStore = require('../memoryStore');
      logs = (await MemStore.find({ type })).slice(0, limit);
    }

    res.json({ logs, total: logs.length });
  } catch (err) {
    console.error('GET /api/logs error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/status — current system status
// ─────────────────────────────────────────────────────────────
router.get('/status', async (req, res) => {
  try {
    const Alert      = getAlertModel();
    const dbMode     = req.app.get('dbMode');
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);

    let latestFire, latestPoaching, recentCount;

    if (Alert) {
      [latestFire, latestPoaching, recentCount] = await Promise.all([
        Alert.findOne({ fire: true }).sort({ received_at: -1 }).lean(),
        Alert.findOne({ poaching: true }).sort({ received_at: -1 }).lean(),
        Alert.countDocuments({ received_at: { $gte: fiveMinsAgo } }),
      ]);

      const lastUpdate = latestFire?.received_at > latestPoaching?.received_at
        ? latestFire?.received_at
        : latestPoaching?.received_at ?? null;

      return res.json({
        fire: {
          detected: latestFire?.fire ?? false,
          value:    latestFire?.rssi_dbm ?? 0,
          lastSeen: latestFire?.received_at ?? null,
          nodeId:   latestFire?.node_id ?? null,
          rssi:     latestFire?.rssi_dbm ?? null,
        },
        poaching: {
          detected: latestPoaching?.poaching ?? false,
          value:    latestPoaching?.rssi_dbm ?? 0,
          lastSeen: latestPoaching?.received_at ?? null,
          nodeId:   latestPoaching?.node_id ?? null,
          rssi:     latestPoaching?.rssi_dbm ?? null,
        },
        nodeStatus: recentCount > 0 ? 'online' : 'offline',
        lastUpdate,
        source: 'gateway',
      });

    } else if (dbMode === 'mongo') {
      const Detection = require('../models/Detection');
      [latestFire, latestPoaching, recentCount] = await Promise.all([
        Detection.findOne({ type: 'fire' }).sort({ timestamp: -1 }).lean(),
        Detection.findOne({ type: 'poaching' }).sort({ timestamp: -1 }).lean(),
        Detection.countDocuments({ timestamp: { $gte: fiveMinsAgo } }),
      ]);
    } else {
      const MemStore = require('../memoryStore');
      [latestFire, latestPoaching, recentCount] = await Promise.all([
        MemStore.findOne({ type: 'fire' }),
        MemStore.findOne({ type: 'poaching' }),
        MemStore.count({ since: fiveMinsAgo }),
      ]);
    }

    res.json({
      fire: {
        detected: latestFire?.detected ?? false,
        value:    latestFire?.value ?? 0,
        lastSeen: latestFire?.timestamp ?? null,
      },
      poaching: {
        detected: latestPoaching?.detected ?? false,
        value:    latestPoaching?.value ?? 0,
        lastSeen: latestPoaching?.timestamp ?? null,
      },
      nodeStatus: recentCount > 0 ? 'online' : 'offline',
      lastUpdate: latestFire?.timestamp > latestPoaching?.timestamp
        ? latestFire?.timestamp
        : latestPoaching?.timestamp ?? null,
      source: 'local',
    });
  } catch (err) {
    console.error('GET /api/status error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/analytics — time-series for charts
// ─────────────────────────────────────────────────────────────
router.get('/analytics', async (req, res) => {
  try {
    const hours  = parseInt(req.query.hours) || 24;
    const since  = new Date(Date.now() - hours * 60 * 60 * 1000);
    const Alert  = getAlertModel();
    const dbMode = req.app.get('dbMode');

    if (Alert) {
      const docs = await Alert.find({ received_at: { $gte: since } })
        .sort({ received_at: 1 })
        .lean();

      return res.json({
        fire: docs
          .filter(d => d.fire || d.alert_type === 'FIRE' || d.alert_type === 'FIRE_AND_POACHING')
          .map(d => ({ timestamp: d.received_at, value: Math.abs(d.rssi_dbm), detected: d.fire })),
        poaching: docs
          .filter(d => d.poaching || d.alert_type === 'POACHING' || d.alert_type === 'FIRE_AND_POACHING')
          .map(d => ({ timestamp: d.received_at, value: Math.abs(d.rssi_dbm), detected: d.poaching })),
      });
    }

    let data = [];
    if (dbMode === 'mongo') {
      const Detection = require('../models/Detection');
      data = await Detection.find({ timestamp: { $gte: since } }).sort({ timestamp: 1 }).lean();
    } else {
      const MemStore = require('../memoryStore');
      data = (await MemStore.find({ since })).reverse();
    }

    res.json({
      fire:     data.filter(d => d.type === 'fire').map(d => ({ timestamp: d.timestamp, value: d.value, detected: d.detected })),
      poaching: data.filter(d => d.type === 'poaching').map(d => ({ timestamp: d.timestamp, value: d.value, detected: d.detected })),
    });
  } catch (err) {
    console.error('GET /api/analytics error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ─────────────────────────────────────────────────────────────
// GET /api/node-info — live node details (RSSI, node ID, etc.)
// ─────────────────────────────────────────────────────────────
router.get('/node-info', async (req, res) => {
  try {
    const Alert = getAlertModel();
    if (!Alert) return res.json({ available: false });

    const latest = await Alert.findOne().sort({ received_at: -1 }).lean();
    if (!latest) return res.json({ available: false });

    res.json({
      available:   true,
      nodeId:      latest.node_id,
      rssi:        latest.rssi_dbm,
      lastSeen:    latest.received_at,
      alertType:   latest.alert_type,
      rawPayload:  latest.raw_payload,
    });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

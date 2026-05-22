/**
 * In-memory store — mimics the Detection model API.
 * Used when MongoDB is not available.
 */
const { v4: uuidv4 } = require('./util/uuid');

let records = [];

// Pre-seed with sample data
function seedMemory() {
  const now = Date.now();
  for (let i = 60; i >= 0; i--) {
    const type = i % 2 === 0 ? 'fire' : 'poaching';
    records.push({
      _id: uuidv4(),
      type,
      detected: Math.random() > 0.6,
      value: parseFloat((Math.random() * 100).toFixed(2)),
      timestamp: new Date(now - i * 60 * 1000),
    });
  }
  console.log('In-memory store seeded with sample data');
}

seedMemory();

const Detection = {
  async save(doc) {
    const record = { _id: uuidv4(), ...doc, timestamp: doc.timestamp || new Date() };
    records.push(record);
    return record;
  },

  async find({ type, since } = {}) {
    let result = [...records];
    if (type) result = result.filter((r) => r.type === type);
    if (since) result = result.filter((r) => new Date(r.timestamp) >= since);
    return result.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  async findOne({ type } = {}) {
    const sorted = [...records]
      .filter((r) => (type ? r.type === type : true))
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    return sorted[0] || null;
  },

  async count({ since } = {}) {
    if (since) return records.filter((r) => new Date(r.timestamp) >= since).length;
    return records.length;
  },
};

module.exports = Detection;

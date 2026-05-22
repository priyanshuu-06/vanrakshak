/**
 * Seed script — populates MongoDB with sample data for testing.
 * Run: node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Detection = require('./models/Detection');

const SAMPLE_COUNT = 60;

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await Detection.deleteMany({});
  console.log('Cleared existing data');

  const now = Date.now();
  const docs = [];

  for (let i = 0; i < SAMPLE_COUNT; i++) {
    const type = i % 2 === 0 ? 'fire' : 'poaching';
    const detected = Math.random() > 0.6;
    docs.push({
      type,
      detected,
      value: parseFloat((Math.random() * 100).toFixed(2)),
      timestamp: new Date(now - (SAMPLE_COUNT - i) * 60 * 1000), // 1 min apart
    });
  }

  await Detection.insertMany(docs);
  console.log(`Inserted ${docs.length} sample records`);
  await mongoose.disconnect();
  console.log('Done.');
}

seed().catch((e) => { console.error(e); process.exit(1); });

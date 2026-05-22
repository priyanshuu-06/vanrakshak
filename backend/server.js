require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const { connectDB, connectGatewayDB } = require('./db');
const authRoutes = require('./routes/auth');
const { startAlertWatcher } = require('./services/alertService');

const app = express();
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    /\.vercel\.app$/,      // any Vercel deployment
    /\.onrender\.com$/,    // Render
  ],
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok' }));

(async () => {
  const mode = await connectDB();
  app.set('dbMode', mode);

  await connectGatewayDB();

  const dataRoutes = require('./routes/data');
  const sosRoutes  = require('./routes/sos');
  app.use('/api', dataRoutes);
  app.use('/api', sosRoutes);

  // Start call/SMS alert watcher
  startAlertWatcher();

  app.listen(process.env.PORT || 5000, () => {
    console.log(`✅ Server running on port ${process.env.PORT || 5000} [db: ${mode}]`);
    console.log(`   Dashboard: http://localhost:3000`);
    console.log(`   API:       http://localhost:5000`);
  });
})().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});

module.exports = app;

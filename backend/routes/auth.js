const express = require('express');
const router = express.Router();

// Hardcoded credentials for demo — replace with DB users in production
const USERS = [
  { username: 'admin', password: 'forest2024', role: 'admin' },
  { username: 'ranger', password: 'ranger123', role: 'ranger' },
];

// POST /api/auth/login
router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }

  const user = USERS.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Simple token: base64 of username:timestamp (replace with JWT in production)
  const token = Buffer.from(`${user.username}:${Date.now()}`).toString('base64');

  res.json({
    token,
    user: { username: user.username, role: user.role },
  });
});

// POST /api/auth/logout
router.post('/logout', (req, res) => {
  res.json({ success: true });
});

module.exports = router;

# ForestGuard — Forest Monitoring Dashboard

A production-ready IoT forest monitoring system with a React dashboard, Node.js/Express backend, MongoDB, and a Raspberry Pi LoRa gateway.

---

## Project Structure

```
forest-monitor/
├── backend/              # Node.js + Express API
│   ├── models/
│   │   └── Detection.js
│   ├── routes/
│   │   ├── auth.js
│   │   └── data.js
│   ├── .env
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/             # React + Vite + Tailwind
│   ├── src/
│   │   ├── api/
│   │   │   └── client.js
│   │   ├── components/
│   │   │   ├── AlertPanel.jsx
│   │   │   ├── AnalyticsCharts.jsx
│   │   │   ├── LogsTable.jsx
│   │   │   └── StatusCards.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   └── Login.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
└── gateway/
    └── forest_gateway.py  # Raspberry Pi LoRa gateway script
```

---

## Quick Start

### 1. Prerequisites
- Node.js 18+
- MongoDB running locally (`mongod`)
- Python 3.9+ (for gateway)

### 2. Backend

```bash
cd backend
npm install
# Edit .env — set MONGO_URI if needed
npm run dev          # starts on port 5000
node seed.js         # optional: populate with sample data
```

### 3. Frontend

```bash
cd frontend
npm install
npm run dev          # starts on port 3000
```

Open http://localhost:3000 — login with `admin / forest2024`

### 4. Gateway (Raspberry Pi)

```bash
pip install requests RPi.GPIO spidev
# Edit API_URL in forest_gateway.py to point to your server
python forest_gateway.py
```

If running without hardware, the script enters **simulation mode** automatically and sends fake data every 5 seconds.

---

## API Reference

| Method | Endpoint         | Description                        |
|--------|------------------|------------------------------------|
| POST   | /api/data        | Ingest detection from gateway      |
| GET    | /api/logs        | Paginated log entries              |
| GET    | /api/status      | Current fire/poaching/node status  |
| GET    | /api/analytics   | Time-series data for charts        |
| POST   | /api/auth/login  | Authenticate user                  |

### POST /api/data payload
```json
{
  "type": "fire",
  "detected": true,
  "value": 87.4,
  "timestamp": "2024-06-01T12:00:00.000Z"
}
```

---

## Dashboard Features

- Login page with glassmorphism UI and forest background
- Status cards: Fire, Poaching, Last Update, Node Status
- Real-time alert panel (red = fire, yellow = poaching)
- Detection logs table with type filter, auto-refresh every 3s
- Analytics area charts for fire and poaching sensor readings

---

## Default Credentials

| Username | Password    | Role   |
|----------|-------------|--------|
| admin    | forest2024  | admin  |
| ranger   | ranger123   | ranger |

> Replace with a proper user database + bcrypt + JWT for production.

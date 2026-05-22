# ForestGuard — Deployment Guide

Complete step-by-step instructions for deploying the forest monitoring system.

---

## Table of Contents
1. [System Requirements](#system-requirements)
2. [Backend Setup](#backend-setup)
3. [Frontend Setup](#frontend-setup)
4. [Gateway Setup (Raspberry Pi)](#gateway-setup-raspberry-pi)
5. [Production Deployment](#production-deployment)
6. [Testing](#testing)
7. [Troubleshooting](#troubleshooting)

---

## System Requirements

### Backend Server
- Node.js 18+ and npm
- MongoDB 5.0+
- 1GB RAM minimum
- Ubuntu 20.04+ / Windows 10+ / macOS 11+

### Frontend
- Node.js 18+ and npm
- Modern browser (Chrome, Firefox, Safari, Edge)

### Gateway (Raspberry Pi)
- Raspberry Pi 4/5 with Raspberry Pi OS
- Python 3.9+
- LoRa HAT module (SX1276/SX1278/SX1262)
- Internet connection (WiFi or Ethernet)

---

## Backend Setup

### 1. Install MongoDB

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install -y mongodb
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

**macOS (Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Windows:**
Download from https://www.mongodb.com/try/download/community

### 2. Configure Backend

```bash
cd backend
npm install
```

Edit `.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/forest_monitor
JWT_SECRET=your_secure_random_string_here
```

### 3. Seed Database (Optional)

```bash
node seed.js
```

This creates 60 sample detection records for testing.

### 4. Start Backend

**Development:**
```bash
npm run dev
```

**Production:**
```bash
npm start
```

Backend runs on http://localhost:5000

### 5. Verify Backend

```bash
curl http://localhost:5000/health
# Should return: {"status":"ok"}

curl http://localhost:5000/api/status
# Should return status JSON
```

---

## Frontend Setup

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure API Endpoint

If backend is on a different server, edit `vite.config.js`:

```js
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://YOUR_BACKEND_IP:5000',  // ← change this
      changeOrigin: true,
    },
  },
}
```

### 3. Start Frontend

**Development:**
```bash
npm run dev
```

**Production Build:**
```bash
npm run build
npm run preview
```

Frontend runs on http://localhost:3000

### 4. Login

Open http://localhost:3000 and login with:
- Username: `admin`
- Password: `forest2024`

---

## Gateway Setup (Raspberry Pi)

### 1. Hardware Wiring

Connect your LoRa HAT to the Raspberry Pi GPIO pins. Example for SX1262:

| LoRa Pin | RPi Pin | GPIO |
|----------|---------|------|
| VCC      | Pin 1   | 3.3V |
| GND      | Pin 6   | GND  |
| MOSI     | Pin 19  | 10   |
| MISO     | Pin 21  | 9    |
| SCK      | Pin 23  | 11   |
| NSS      | Pin 24  | 8    |
| RESET    | Pin 11  | 17   |
| BUSY     | Pin 12  | 18   |
| DIO1     | Pin 22  | 25   |

> Adjust pins based on your specific LoRa module datasheet.

### 2. Install Python Dependencies

```bash
sudo apt update
sudo apt install -y python3-pip python3-dev
pip3 install requests RPi.GPIO spidev
```

### 3. Configure Gateway Script

Edit `gateway/forest_gateway.py`:

```python
API_URL = "http://YOUR_SERVER_IP:5000/api/data"  # ← change this
LORA_FREQ = 433.0  # MHz — match your LoRa sender frequency
```

### 4. Test in Simulation Mode

Run without hardware to test API connection:

```bash
python3 forest_gateway.py
```

You should see:
```
ForestGuard Gateway Node starting...
Mode: SIMULATION
✓ Sent [fire] detected=True value=42.5
```

### 5. Run with Hardware

Once wiring is complete:

```bash
sudo python3 forest_gateway.py
```

### 6. Run as System Service (Optional)

Create `/etc/systemd/system/forest-gateway.service`:

```ini
[Unit]
Description=ForestGuard LoRa Gateway
After=network.target

[Service]
Type=simple
User=pi
WorkingDirectory=/home/pi/forest-monitor/gateway
ExecStart=/usr/bin/python3 forest_gateway.py
Restart=always
RestartSec=10

[Install]
WantedBy=multi-user.target
```

Enable and start:
```bash
sudo systemctl daemon-reload
sudo systemctl enable forest-gateway
sudo systemctl start forest-gateway
sudo systemctl status forest-gateway
```

---

## Production Deployment

### Backend (PM2)

```bash
npm install -g pm2
cd backend
pm2 start server.js --name forest-backend
pm2 save
pm2 startup
```

### Frontend (Nginx)

Build the frontend:
```bash
cd frontend
npm run build
```

Configure Nginx (`/etc/nginx/sites-available/forest-monitor`):

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /path/to/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable and restart:
```bash
sudo ln -s /etc/nginx/sites-available/forest-monitor /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### SSL (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

---

## Testing

### 1. Test Backend API

```bash
# Health check
curl http://localhost:5000/health

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"forest2024"}'

# Send detection
curl -X POST http://localhost:5000/api/data \
  -H "Content-Type: application/json" \
  -d '{"type":"fire","detected":true,"value":85.3,"timestamp":"2024-06-01T12:00:00Z"}'

# Get logs
curl http://localhost:5000/api/logs

# Get status
curl http://localhost:5000/api/status

# Get analytics
curl http://localhost:5000/api/analytics?hours=24
```

### 2. Test Frontend

1. Open http://localhost:3000
2. Login with `admin / forest2024`
3. Verify all dashboard sections load
4. Check auto-refresh (every 3 seconds)
5. Test filter buttons in logs table

### 3. Test Gateway

Run the gateway script and verify:
- Console shows "✓ Sent [type] detected=X value=Y"
- Backend logs show incoming POST requests
- Dashboard updates with new data

---

## Troubleshooting

### Backend won't start

**Error: "MongoDB connection error"**
- Check MongoDB is running: `sudo systemctl status mongodb`
- Verify MONGO_URI in `.env`
- Test connection: `mongosh mongodb://localhost:27017/forest_monitor`

**Error: "Port 5000 already in use"**
- Change PORT in `.env`
- Kill existing process: `lsof -ti:5000 | xargs kill -9`

### Frontend shows blank page

- Check browser console for errors
- Verify backend is running: `curl http://localhost:5000/health`
- Clear browser cache and reload
- Check proxy configuration in `vite.config.js`

### Gateway errors

**"RPi.GPIO not found"**
- Install: `pip3 install RPi.GPIO`
- Run with sudo: `sudo python3 forest_gateway.py`

**"SX1276 not found"**
- Check wiring connections
- Verify SPI is enabled: `sudo raspi-config` → Interface Options → SPI → Enable
- Test SPI: `ls /dev/spi*` (should show `/dev/spidev0.0`)

**"Connection error — is the backend running?"**
- Verify API_URL in script points to correct server
- Test: `curl http://YOUR_SERVER_IP:5000/health`
- Check firewall: `sudo ufw allow 5000`

### Dashboard not updating

- Check browser console for API errors
- Verify backend is reachable
- Check CORS settings in backend
- Ensure MongoDB has recent data: `mongosh` → `use forest_monitor` → `db.detections.find().limit(5)`

---

## Security Recommendations

1. **Change default credentials** in `backend/routes/auth.js`
2. **Use environment variables** for all secrets
3. **Enable HTTPS** with Let's Encrypt
4. **Implement JWT authentication** (replace simple token)
5. **Add rate limiting** to API endpoints
6. **Use bcrypt** for password hashing
7. **Restrict MongoDB access** with authentication
8. **Set up firewall rules** (ufw/iptables)

---

## Monitoring

### Backend Logs
```bash
pm2 logs forest-backend
```

### Gateway Logs
```bash
sudo journalctl -u forest-gateway -f
```

### MongoDB Logs
```bash
sudo tail -f /var/log/mongodb/mongod.log
```

---

## Support

For issues or questions:
1. Check logs for error messages
2. Review this troubleshooting guide
3. Verify all dependencies are installed
4. Test each component independently

---

**System Status Checklist:**
- [ ] MongoDB running
- [ ] Backend API responding
- [ ] Frontend accessible
- [ ] Gateway sending data
- [ ] Dashboard updating every 3s
- [ ] Charts displaying data
- [ ] Logs table populated

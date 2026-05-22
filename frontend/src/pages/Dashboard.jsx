import React, { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';
import TigerLogo from '../components/TigerLogo';
import StatusCards from '../components/StatusCards';
import AlertPanel from '../components/AlertPanel';
import LogsTable from '../components/LogsTable';
import AnalyticsCharts from '../components/AnalyticsCharts';
import SOSButton from '../components/SOSButton';

const REFRESH_INTERVAL = 3000;
const NAV_ITEMS = ['Overview', 'Fire Detection', 'Anti-Poaching', 'Analytics', 'Node Status'];

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState('Overview');
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [analytics, setAnalytics] = useState({ fire: [], poaching: [] });
  const [loading, setLoading] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(null);

  const fetchAll = useCallback(async () => {
    try {
      const [s, l, a] = await Promise.all([
        api.get('/status'),
        api.get('/logs?limit=50'),
        api.get('/analytics?hours=24'),
      ]);
      setStatus(s.data);
      setLogs(l.data.logs);
      setAnalytics(a.data);
      setLastRefresh(new Date());
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, REFRESH_INTERVAL);
    return () => clearInterval(interval);
  }, [fetchAll]);

  const handleLogout = () => { logout(); navigate('/login'); };
  const latestAlert = logs.find((l) => l.detected);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col w-full overflow-x-hidden">

      {/* ══ NAVBAR — dark green like RSS ══ */}
      <header className="bg-green-900 sticky top-0 z-50">
        {/* Top strip */}
        <div className="border-b border-green-800 px-6 lg:px-10 py-2.5 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <TigerLogo className="w-9 h-9" />
            <div>
              <p className="text-white font-bold text-sm tracking-widest uppercase leading-none">
                Vanrakshak
              </p>
              <p className="text-green-400 text-xs tracking-wider">वनरक्षक — Forest Protection</p>
            </div>
          </div>

          {/* Right info */}
          <div className="flex items-center gap-5">
            {lastRefresh && (
              <span className="hidden md:block text-green-400 text-xs">
                Synced {lastRefresh.toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true })}
              </span>
            )}
            <div className="flex items-center gap-2 border border-green-700 px-3 py-1.5">
              <div className={`w-2 h-2 rounded-full ${status?.nodeStatus === 'online' ? 'bg-green-400 animate-pulse' : 'bg-red-400'}`}/>
              <span className="text-green-300 text-xs uppercase tracking-wider">
                {status?.nodeStatus === 'online' ? 'Node Online' : 'Node Offline'}
              </span>
            </div>
            <div className="flex items-center gap-2 pl-4 border-l border-green-800">
              <div className="w-7 h-7 bg-green-700 flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {user?.username?.[0]?.toUpperCase()}
                </span>
              </div>
              <span className="text-green-200 text-xs hidden sm:block">{user?.username}</span>
            </div>
          </div>
        </div>

        {/* Nav links */}
        <div className="px-6 lg:px-10 flex items-center justify-between h-11">
          <nav className="flex items-center gap-6">
            {NAV_ITEMS.map((item) => (
              <button
                key={item}
                onClick={() => setActiveNav(item)}
                className={activeNav === item ? 'nav-link-active' : 'nav-link'}
              >
                {item}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <button onClick={fetchAll}
              className="flex items-center gap-1.5 text-green-300 hover:text-white text-xs uppercase tracking-widest transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
              Refresh
            </button>
            <button onClick={handleLogout}
              className="flex items-center gap-1.5 text-green-300 hover:text-white text-xs uppercase tracking-widest transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* ══ HERO BANNER ══ */}
      <div className="relative h-52 overflow-hidden w-full">
        <img
          src="https://images.pexels.com/photos/167698/pexels-photo-167698.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="forest"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-green-900/60"/>
        <div className="absolute inset-0 flex items-center justify-between px-6 lg:px-10">
          <div>
            <p className="text-green-300 text-xs font-bold uppercase tracking-widest mb-2">
              Live Monitoring Dashboard
            </p>
            <h1 className="text-white text-3xl font-bold">Vanrakshak — Forest Protection</h1>
            <p className="text-white/60 text-sm mt-1">
              Real-time fire & anti-poaching detection via LoRa sensor network
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-3">
            {[
              { img: 'https://images.pexels.com/photos/338936/pexels-photo-338936.jpeg?auto=compress&cs=tinysrgb&w=200',                                                    label: 'Aerial View' },
              { img: 'https://images.pexels.com/photos/51951/forest-fire-fire-smoke-conservation-51951.jpeg?auto=compress&cs=tinysrgb&w=200',                          label: 'Fire Zone' },
              { img: 'https://images.pexels.com/photos/167698/pexels-photo-167698.jpeg?auto=compress&cs=tinysrgb&w=200',                                               label: 'Ground Sensor' },
            ].map((item) => (
              <div key={item.label} className="relative overflow-hidden border-2 border-white/20 w-28">
                <img src={item.img} alt={item.label} className="w-28 h-16 object-cover opacity-80"/>
                <div className="absolute bottom-0 inset-x-0 bg-green-900/80 text-center py-0.5">
                  <span className="text-white text-xs">{item.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ MAIN CONTENT ══ */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 lg:px-10 py-10 space-y-10">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="flex flex-col items-center gap-4">
              <div className="w-8 h-8 border-2 border-green-700 border-t-transparent rounded-full animate-spin"/>
              <p className="text-gray-400 text-sm tracking-wider">Loading monitoring data...</p>
            </div>
          </div>
        ) : (
          <>
            <Section label="System Status"><StatusCards status={status}/></Section>
            <Section label="Active Alert"><AlertPanel alert={latestAlert}/></Section>
            <Section label="SOS Emergency Alert">
              <div className="bg-white border border-gray-100 shadow-sm p-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-gray-900 font-bold text-base">Forest Guard Emergency SOS</p>
                    <p className="text-gray-400 text-sm mt-1">
                      Press only in case of confirmed fire or emergency. This will call the ranger immediately.
                    </p>
                  </div>
                  <SOSButton />
                </div>
              </div>
            </Section>
            <Section label="Sensor Analytics — Last 24 Hours"><AnalyticsCharts data={analytics}/></Section>
            <Section label="Detection Log"><LogsTable logs={logs}/></Section>
          </>
        )}
      </main>

      {/* ══ FOOTER ══ */}
      <footer className="bg-green-900 text-white py-8 mt-10">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <TigerLogo className="w-7 h-7" />
            <span className="text-green-300 text-xs">© 2024 Vanrakshak — Forest Protection System</span>
          </div>
          <div className="flex items-center gap-6">
            {['Documentation', 'API Reference', 'Support'].map(l => (
              <span key={l} className="text-green-400 text-xs hover:text-white cursor-pointer transition-colors">{l}</span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"/>
            <span className="text-green-400 text-xs">Auto-refresh every 3s</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
      <div className="flex items-center gap-3 mb-5">
        <div className="w-1 h-5 bg-green-700"/>
        <p className="section-tag">{label}</p>
      </div>
      {children}
    </motion.section>
  );
}

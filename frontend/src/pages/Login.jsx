import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import TigerLogo from '../components/TigerLogo';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(form.username, form.password);
      navigate('/dashboard');
    } catch {
      setError('Invalid credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col w-full overflow-x-hidden">

      {/* ══ NAVBAR ══ */}
      <nav className="bg-green-900 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16">
          <button onClick={() => navigate('/')} className="flex items-center gap-3">
            <TigerLogo className="w-10 h-10" />
            <div className="text-left">
              <p className="text-white font-bold text-base tracking-widest uppercase leading-none">Vanrakshak</p>
              <p className="text-green-400 text-xs tracking-wider">वनरक्षक — Forest Guardian</p>
            </div>
          </button>
          <button onClick={() => navigate('/')}
            className="flex items-center gap-2 text-green-300 hover:text-white text-xs uppercase tracking-widest transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
            </svg>
            Back to Home
          </button>
        </div>
      </nav>

      {/* ══ SPLIT LAYOUT ══ */}
      <div className="flex flex-1">

        {/* Left — forest image panel */}
        <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
          <img
            src="https://images.pexels.com/photos/167698/pexels-photo-167698.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Forest"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-green-900/65"/>
          <div className="absolute inset-0 flex flex-col justify-center px-16">
            <motion.div initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7 }}>
              <TigerLogo className="w-16 h-16 mb-8" />
              <p className="text-green-300 text-xs font-bold uppercase tracking-widest mb-4">
                Forest Protection System
              </p>
              <h2 className="text-white text-4xl font-bold leading-tight mb-6">
                Protecting Forests<br/>with Technology
              </h2>
              <p className="text-white/60 text-base leading-relaxed mb-10">
                Real-time fire detection and anti-poaching monitoring powered by
                LoRa sensor networks and live data analytics.
              </p>
              <div className="space-y-4">
                {[
                  { icon: '🔥', label: 'Fire Detection',   desc: 'Instant thermal & smoke alerts' },
                  { icon: '🛡️', label: 'Anti-Poaching',    desc: 'Motion & acoustic surveillance' },
                  { icon: '📊', label: 'Live Analytics',   desc: '24-hour sensor trend charts' },
                  { icon: '📡', label: 'LoRa Network',     desc: 'Long-range IoT connectivity' },
                ].map(f => (
                  <div key={f.label} className="flex items-center gap-4">
                    <span className="text-2xl">{f.icon}</span>
                    <div>
                      <p className="text-white font-semibold text-sm">{f.label}</p>
                      <p className="text-white/50 text-xs">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        {/* Right — login form */}
        <div className="w-full lg:w-1/2 bg-white flex items-center justify-center px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md"
          >
            {/* Mobile logo */}
            <div className="flex items-center gap-3 mb-10 lg:hidden">
              <TigerLogo className="w-10 h-10" />
              <div>
                <p className="text-gray-900 font-bold text-lg tracking-widest uppercase">Vanrakshak</p>
                <p className="text-green-600 text-xs">वनरक्षक — Forest Guardian</p>
              </div>
            </div>

            <p className="section-tag mb-3">Secure Access</p>
            <h1 className="text-gray-900 text-3xl font-bold mb-2">Sign In</h1>
            <p className="text-gray-400 text-sm mb-10">
              Access the Vanrakshak monitoring dashboard
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Username
                </label>
                <input
                  type="text"
                  autoComplete="username"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  className="w-full border-2 border-gray-100 focus:border-green-600
                             px-4 py-3 text-gray-800 text-sm outline-none transition-colors"
                  placeholder="Enter your username"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                  Password
                </label>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full border-2 border-gray-100 focus:border-green-600
                             px-4 py-3 text-gray-800 text-sm outline-none transition-colors"
                  placeholder="Enter your password"
                  required
                />
              </div>

              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-red-50 border border-red-200 px-4 py-3 text-red-600 text-sm"
                >
                  {error}
                </motion.div>
              )}

              <button type="submit" disabled={loading}
                className="btn-green w-full py-3.5 flex items-center justify-center gap-2 mt-2">
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Authenticating...
                  </>
                ) : 'Access Dashboard'}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center justify-between">
              <p className="text-gray-400 text-xs">
                Demo: <span className="text-green-700 font-bold">admin / forest2024</span>
              </p>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"/>
                <span className="text-gray-400 text-xs">System Online</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

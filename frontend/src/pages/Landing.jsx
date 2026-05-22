import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import TigerLogo from '../components/TigerLogo';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-white flex flex-col w-full overflow-x-hidden">

      {/* ══ NAVBAR ══ */}
      <nav className="bg-green-900 sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between h-16 w-full">
          <div className="flex items-center gap-3">
            <TigerLogo className="w-10 h-10" />
            <div>
              <p className="text-white font-bold text-base tracking-widest uppercase leading-none">Vanrakshak</p>
              <p className="text-green-400 text-xs tracking-wider">वनरक्षक — Forest Guardian</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-8">
            <a href="#about"        className="nav-link">About</a>
            <a href="#features"     className="nav-link">Features</a>
            <a href="#how-it-works" className="nav-link">How It Works</a>
            <a href="#technology"   className="nav-link">Technology</a>
          </div>
          <button onClick={() => navigate('/login')} className="btn-outline text-xs py-2 px-6">
            Sign In
          </button>
        </div>
      </nav>

      {/* ══ HERO ══ */}
      <div className="relative h-[600px] overflow-hidden w-full">
        <img
          src="https://images.pexels.com/photos/167698/pexels-photo-167698.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Forest aerial"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, rgba(5,46,22,0.65) 0%, rgba(5,46,22,0.3) 50%, rgba(5,46,22,0.8) 100%)' }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
          <motion.div initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
            <div className="flex justify-center mb-6">
              <TigerLogo className="w-20 h-20 drop-shadow-2xl" />
            </div>
            <p className="text-green-300 text-xs font-bold uppercase tracking-widest mb-4">
              Real-Time IoT Forest Monitoring System
            </p>
            <h1 className="text-white text-5xl md:text-6xl font-bold leading-tight mb-4 max-w-3xl">
              Vanrakshak
            </h1>
            <p className="text-green-200 text-xl mb-4">वनरक्षक — Forest Guardian</p>
            <p className="text-white/70 text-base max-w-2xl mx-auto mb-10">
              Advanced fire detection and anti-poaching monitoring powered by LoRa sensor
              networks, Raspberry Pi gateways and real-time data analytics.
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <button onClick={() => navigate('/login')} className="btn-green px-10 py-3 text-sm">
                Access Dashboard
              </button>
              <a href="#about" className="btn-outline px-10 py-3 text-sm">Learn More</a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ══ STATS BAR ══ */}
      <div className="bg-green-800 py-7">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { value: 'Every 15min', label: '1 Elephant Poached' },
            { value: '< 3s',        label: 'Alert Response Time' },
            { value: '24/7',        label: 'Continuous Monitoring' },
            { value: 'LoRa',        label: 'Long Range Network' },
          ].map((s) => (
            <div key={s.label}>
              <p className="text-white text-2xl font-bold">{s.value}</p>
              <p className="text-green-300 text-xs uppercase tracking-wider mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ══ ABOUT ══ */}
      <div id="about" className="max-w-7xl mx-auto px-6 py-20">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          <div>
            <p className="section-tag mb-3">About Vanrakshak</p>
            <h2 className="text-gray-900 text-4xl font-bold leading-tight mb-6">
              Forest Monitoring,<br/>Reporting & Verification
            </h2>
            <p className="text-gray-500 leading-relaxed mb-5">
              Vanrakshak (वनरक्षक — "Forest Guardian") is an advanced IoT-powered forest
              protection system named after India's forest rangers. Using LoRa-based sensor
              networks deployed across forest zones, it continuously monitors for fire hazards
              and poaching activity, delivering instant alerts to rangers and administrators.
            </p>
            <p className="text-gray-500 leading-relaxed mb-8">
              The system integrates seamlessly with existing forest management workflows,
              providing Monitoring, Reporting and Verification (MRV) capabilities aligned
              with international conservation standards including REDD+ and VCS.
            </p>
            <div className="grid grid-cols-2 gap-4 mb-8">
              {[
                { label: 'Fire Detection',   desc: 'Thermal & smoke sensors with instant alerts' },
                { label: 'Anti-Poaching',    desc: 'Motion & acoustic detection in protected zones' },
                { label: 'LoRa Network',     desc: 'Long-range, low-power sensor communication' },
                { label: 'Live Dashboard',   desc: 'Real-time data visualization & analytics' },
              ].map(f => (
                <div key={f.label} className="border-l-4 border-green-700 pl-3">
                  <p className="text-gray-900 font-bold text-sm">{f.label}</p>
                  <p className="text-gray-400 text-xs mt-0.5">{f.desc}</p>
                </div>
              ))}
            </div>
            <button onClick={() => navigate('/login')} className="btn-green">
              Access Dashboard
            </button>
          </div>
          <div className="relative">
            <img
              src="https://images.pexels.com/photos/338936/pexels-photo-338936.jpeg?auto=compress&cs=tinysrgb&w=800"
              alt="Forest aerial view"
              className="w-full h-80 object-cover"
            />
            <div className="absolute -bottom-4 -left-4 bg-green-800 text-white p-5 w-52">
              <p className="text-3xl font-bold">24/7</p>
              <p className="text-green-300 text-xs uppercase tracking-wider mt-1">Continuous Forest Surveillance</p>
            </div>
          </div>
        </div>
      </div>

      {/* ══ FEATURES ══ */}
      <div id="features" className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="section-tag mb-3">Core Capabilities</p>
            <h2 className="text-gray-900 text-4xl font-bold">Full-Service Forest Protection</h2>
            <p className="text-gray-400 mt-3 max-w-xl mx-auto text-sm">
              Vanrakshak combines IoT hardware, cloud backend and real-time analytics
              into a single integrated forest monitoring platform.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                img: 'https://images.pexels.com/photos/51951/forest-fire-fire-smoke-conservation-51951.jpeg?auto=compress&cs=tinysrgb&w=600',
                title: 'Fire Detection & Monitoring',
                desc: 'Real-time thermal and smoke sensor monitoring with instant alerts. LoRa nodes transmit sensor readings every few seconds for immediate fire hazard detection.',
                points: ['Thermal sensor readings', 'Smoke concentration levels', 'GPS-tagged alert zones', 'Historical fire maps'],
              },
              {
                img: 'https://images.pexels.com/photos/167698/pexels-photo-167698.jpeg?auto=compress&cs=tinysrgb&w=600',
                title: 'Anti-Poaching Surveillance',
                desc: 'Motion and acoustic sensors detect unauthorized human activity in protected zones. Automated alerts notify rangers with precise location data.',
                points: ['Motion detection sensors', 'Acoustic monitoring', 'Ranger alert system', 'Activity heat maps'],
              },
              {
                img: 'https://images.pexels.com/photos/957024/forest-trees-perspective-bright-957024.jpeg?auto=compress&cs=tinysrgb&w=600',
                title: 'Data Analytics & Reporting',
                desc: 'Historical trend analysis, detection graphs and comprehensive logs. All sensor data stored in MongoDB and visualized for MRV reporting.',
                points: ['24-hour trend charts', 'Detection log export', 'MRV-ready reports', 'Node health monitoring'],
              },
            ].map((f) => (
              <div key={f.title} className="bg-white shadow-sm overflow-hidden">
                <img src={f.img} alt={f.title} className="w-full h-48 object-cover"/>
                <div className="p-6">
                  <h3 className="text-gray-900 font-bold text-lg mb-3">{f.title}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-4">{f.desc}</p>
                  <ul className="space-y-1.5">
                    {f.points.map(p => (
                      <li key={p} className="flex items-center gap-2 text-xs text-gray-500">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-600 flex-shrink-0"/>
                        {p}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ FULL WIDTH CTA ══ */}
      <div className="relative h-72 overflow-hidden w-full">
        <img
          src="https://images.pexels.com/photos/957024/forest-trees-perspective-bright-957024.jpeg?auto=compress&cs=tinysrgb&w=1920"
          alt="Forest canopy"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-green-900/75 flex items-center justify-center">
          <div className="text-center px-6">
            <h2 className="text-white text-4xl font-bold mb-4">Protecting Forests in Real Time</h2>
            <p className="text-green-200 text-base mb-8 max-w-xl mx-auto">
              Join forest rangers and conservationists using Vanrakshak to protect
              biodiversity and prevent deforestation.
            </p>
            <button onClick={() => navigate('/login')} className="btn-green px-10 py-3">
              Get Started
            </button>
          </div>
        </div>
      </div>

      {/* ══ HOW IT WORKS ══ */}
      <div id="how-it-works" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-14">
          <p className="section-tag mb-3">Data Flow</p>
          <h2 className="text-gray-900 text-4xl font-bold">How Vanrakshak Works</h2>
          <p className="text-gray-400 mt-3 max-w-xl mx-auto text-sm">
            A complete end-to-end pipeline from field sensors to your dashboard.
          </p>
        </div>
        <div className="grid md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'LoRa Field Sensors',    desc: 'Thermal, smoke and motion sensors deployed in forest zones transmit JSON data via LoRa radio at 433 MHz.' },
            { step: '02', title: 'Raspberry Pi Gateway',  desc: 'Pi 5 gateway node receives LoRa packets, parses JSON and forwards detection data to the backend API.' },
            { step: '03', title: 'Node.js Backend',       desc: 'Express API processes, validates and stores all detections in MongoDB with timestamps and sensor values.' },
            { step: '04', title: 'React Dashboard',       desc: 'Live dashboard displays status cards, alerts, analytics charts and detection logs with 3-second auto-refresh.' },
          ].map((s) => (
            <div key={s.step} className="border-t-4 border-green-700 pt-6">
              <p className="text-green-700 text-3xl font-bold mb-3">{s.step}</p>
              <h3 className="text-gray-900 font-bold text-base mb-2">{s.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ══ TECHNOLOGY ══ */}
      <div id="technology" className="bg-gray-50 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <p className="section-tag mb-3">Tech Stack</p>
            <h2 className="text-gray-900 text-4xl font-bold">Built With Modern Technology</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: 'React + Vite',      role: 'Frontend Dashboard', icon: '⚛️' },
              { name: 'Node.js + Express', role: 'Backend API',        icon: '🟢' },
              { name: 'MongoDB',           role: 'Database',           icon: '🍃' },
              { name: 'LoRa / SX1276',     role: 'Sensor Network',     icon: '📡' },
              { name: 'Raspberry Pi 5',    role: 'Gateway Node',       icon: '🖥️' },
              { name: 'Tailwind CSS',      role: 'UI Styling',         icon: '🎨' },
              { name: 'Framer Motion',     role: 'Animations',         icon: '✨' },
              { name: 'Recharts',          role: 'Data Visualization', icon: '📊' },
            ].map(t => (
              <div key={t.name} className="bg-white border border-gray-100 shadow-sm p-5 text-center hover:shadow-md transition-shadow">
                <p className="text-3xl mb-3">{t.icon}</p>
                <p className="text-gray-900 font-bold text-sm">{t.name}</p>
                <p className="text-gray-400 text-xs mt-1">{t.role}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ══ ENDANGERED ANIMALS AWARENESS ══ */}
      <div className="bg-green-900 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <p className="text-green-400 text-xs font-bold uppercase tracking-widest mb-3">Why It Matters</p>
            <h2 className="text-white text-4xl font-bold mb-4">Animals We Protect</h2>
            <p className="text-green-300 text-sm max-w-xl mx-auto">
              These animals are most frequently targeted by poachers.
              Vanrakshak's sensor network helps detect and prevent illegal activity
              before it's too late.
            </p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { img: 'https://images.pexels.com/photos/66898/elephant-cub-tsavo-kenya-66898.jpeg?auto=compress&cs=tinysrgb&w=400',   name: 'Elephants', fact: '1 poached every 15 minutes' },
              { img: 'https://images.pexels.com/photos/145939/pexels-photo-145939.jpeg?auto=compress&cs=tinysrgb&w=400',              name: 'Tigers',    fact: 'Only ~3,200 remain in wild' },
              { img: 'https://images.pexels.com/photos/631292/pexels-photo-631292.jpeg?auto=compress&cs=tinysrgb&w=400',              name: 'Rhinos',    fact: 'All 5 species threatened' },
              { img: 'https://images.pexels.com/photos/247502/pexels-photo-247502.jpeg?auto=compress&cs=tinysrgb&w=400',              name: 'Leopards',  fact: 'Rapidly disappearing' },
            ].map((a) => (
              <div key={a.name} className="relative overflow-hidden group">
                <img src={a.img} alt={a.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"/>
                <div className="absolute inset-0 bg-green-900/60 group-hover:bg-green-900/40 transition-colors"/>
                <div className="absolute bottom-0 inset-x-0 p-4">
                  <p className="text-white font-bold text-base">{a.name}</p>
                  <p className="text-green-300 text-xs mt-0.5">{a.fact}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-center text-green-500 text-xs mt-8">
            Source: <a href="https://saveanimalsfacingextinction.org" target="_blank" rel="noopener noreferrer"
              className="underline hover:text-green-300">saveanimalsfacingextinction.org</a>
          </p>
        </div>
      </div>

      {/* ══ FOOTER ══ */}
      <footer className="bg-green-900 text-white py-14">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-4 gap-10 mb-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <TigerLogo className="w-10 h-10" />
              <div>
                <p className="font-bold text-base tracking-widest uppercase">Vanrakshak</p>
                <p className="text-green-400 text-xs">वनरक्षक — Forest Guardian</p>
              </div>
            </div>
            <p className="text-green-300 text-sm leading-relaxed max-w-sm">
              Real-time IoT forest monitoring system for fire detection and anti-poaching
              operations. Protecting India's forests with technology.
            </p>
          </div>
          <div>
            <p className="font-bold text-xs uppercase tracking-widest mb-4 text-green-400">Navigation</p>
            <div className="space-y-2">
              {['About', 'Features', 'How It Works', 'Technology'].map(l => (
                <a key={l} href={`#${l.toLowerCase().replace(/ /g, '-')}`}
                  className="block text-green-200 text-sm hover:text-white transition-colors">{l}</a>
              ))}
            </div>
          </div>
          <div>
            <p className="font-bold text-xs uppercase tracking-widest mb-4 text-green-400">System</p>
            <div className="space-y-2">
              {['Dashboard', 'API Reference', 'Documentation', 'Support'].map(l => (
                <p key={l} className="text-green-200 text-sm hover:text-white cursor-pointer transition-colors">{l}</p>
              ))}
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-6 pt-6 border-t border-green-800 flex items-center justify-between flex-wrap gap-4">
          <p className="text-green-400 text-xs">© 2024 Vanrakshak — Forest Protection System. All rights reserved.</p>
          <p className="text-green-400 text-xs">Powered by LoRa IoT Network</p>
        </div>
      </footer>
    </div>
  );
}

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AlertPanel({ alert }) {
  const cfg = {
    fire: {
      label: 'FIRE DETECTED',
      desc: 'Fire hazard detected in monitored forest zone. Immediate response recommended.',
      img: 'https://images.pexels.com/photos/51951/forest-fire-fire-smoke-conservation-51951.jpeg?auto=compress&cs=tinysrgb&w=600',
      bg: 'bg-red-50 border-red-200',
      badge: 'bg-red-100 text-red-700 border-red-200',
      dot: 'bg-red-500',
      title: 'text-red-800',
    },
    poaching: {
      label: 'POACHING ACTIVITY',
      desc: 'Suspicious human activity detected in protected area. Rangers have been notified.',
      img: 'https://images.pexels.com/photos/167698/pexels-photo-167698.jpeg?auto=compress&cs=tinysrgb&w=600',
      bg: 'bg-yellow-50 border-yellow-200',
      badge: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      dot: 'bg-yellow-500',
      title: 'text-yellow-900',
    },
  };

  const c = alert ? cfg[alert.type] : null;

  return (
    <AnimatePresence mode="wait">
      {alert && c ? (
        <motion.div
          key={alert._id || alert.timestamp}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`border ${c.bg} flex flex-col sm:flex-row overflow-hidden shadow-sm`}
        >
          <div className="sm:w-44 h-32 sm:h-auto flex-shrink-0">
            <img src={c.img} alt="alert" className="w-full h-full object-cover"/>
          </div>
          <div className="flex-1 p-6">
            <div className="flex items-center gap-3 flex-wrap mb-3">
              <span className={`status-pill border ${c.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${c.dot} animate-pulse`}/>
                {c.label}
              </span>
              <span className="text-gray-400 text-xs">{new Date(alert.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true })}</span>
            </div>
            <p className={`${c.title} font-bold text-base mb-4`}>{c.desc}</p>
            <div className="flex items-center gap-8">
              {[
                { label: 'Sensor Value', value: alert.value },
                { label: 'Type', value: alert.type.charAt(0).toUpperCase() + alert.type.slice(1) },
                { label: 'Status', value: alert.detected ? 'Active' : 'Resolved' },
              ].map(s => (
                <div key={s.label}>
                  <p className="text-gray-400 text-xs uppercase tracking-wider">{s.label}</p>
                  <p className="text-gray-900 font-bold text-sm mt-0.5">{s.value}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div key="clear" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="bg-green-50 border border-green-200 p-5 flex items-center gap-4">
          <div className="w-10 h-10 bg-green-100 border border-green-200 flex items-center justify-center">
            <svg className="w-5 h-5 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
            </svg>
          </div>
          <div>
            <p className="text-green-800 font-bold text-sm">All Systems Clear</p>
            <p className="text-green-600 text-xs mt-0.5">No active alerts — forest zone is secure</p>
          </div>
          <div className="ml-auto hidden sm:block">
            <img src="https://images.pexels.com/photos/167698/pexels-photo-167698.jpeg?auto=compress&cs=tinysrgb&w=400"
              alt="forest" className="w-32 h-16 object-cover opacity-60"/>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

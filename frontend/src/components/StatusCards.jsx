import React from 'react';
import { motion } from 'framer-motion';

// Fix: always show time in local timezone (IST)
function fmt(ts) {
  if (!ts) return 'No data';
  return new Date(ts).toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', hour12: true,
  });
}

function fmtTime(ts) {
  if (!ts) return 'Waiting...';
  return new Date(ts).toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true,
  });
}

function Card({ title, icon, statusLabel, statusText, sub, isAlert, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="bg-white border border-gray-100 shadow-sm p-5 flex flex-col gap-4
                 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 bg-green-50 border border-green-100 flex items-center justify-center text-green-700">
          {icon}
        </div>
        <span className={`status-pill text-xs font-bold uppercase tracking-wider
          ${isAlert
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-green-50 text-green-700 border border-green-200'}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${isAlert ? 'bg-red-500 animate-pulse' : 'bg-green-500'}`}/>
          {statusLabel}
        </span>
      </div>
      <div>
        <p className="text-gray-400 text-xs uppercase tracking-wider font-semibold">{title}</p>
        <p className="text-gray-900 font-bold text-base mt-1">{statusText}</p>
        <p className="text-gray-400 text-xs mt-1.5">{sub}</p>
      </div>
    </motion.div>
  );
}

export default function StatusCards({ status }) {
  if (!status) return null;
  const fire  = status.fire?.detected;
  const poach = status.poaching?.detected;
  const online = status.nodeStatus === 'online';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <Card title="Fire Detection" delay={0} isAlert={fire}
        statusLabel={fire ? 'ALERT' : 'SAFE'}
        statusText={fire ? 'Fire Detected' : 'No Fire Detected'}
        sub={`Sensor: ${status.fire?.value ?? 0} · ${fmt(status.fire?.lastSeen)}`}
        icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z"/>
        </svg>}
      />
      <Card title="Anti-Poaching" delay={0.05} isAlert={poach}
        statusLabel={poach ? 'ALERT' : 'CLEAR'}
        statusText={poach ? 'Activity Detected' : 'No Activity'}
        sub={`Sensor: ${status.poaching?.value ?? 0} · ${fmt(status.poaching?.lastSeen)}`}
        icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"/>
        </svg>}
      />
      <Card title="Last Update" delay={0.1} isAlert={false}
        statusLabel="LIVE"
        statusText={fmtTime(status.lastUpdate)}
        sub={status.lastUpdate ? new Date(status.lastUpdate).toLocaleDateString('en-IN', { timeZone: 'Asia/Kolkata' }) : 'No data yet'}
        icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>}
      />
      <Card title="Gateway Node" delay={0.15} isAlert={!online}
        statusLabel={online ? 'ONLINE' : 'OFFLINE'}
        statusText={online ? 'LoRa Node Active' : 'No Signal'}
        sub="Raspberry Pi LoRa Gateway"
        icon={<svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
            d="M8.288 15.038a5.25 5.25 0 017.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12.53 18.22l-.53.53-.53-.53a.75.75 0 011.06 0z"/>
        </svg>}
      />
    </div>
  );
}

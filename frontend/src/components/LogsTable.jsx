import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function LogsTable({ logs }) {
  const [filter, setFilter] = useState('all');
  const filtered = filter === 'all' ? logs : logs.filter((l) => l.type === filter);

  return (
    <div className="bg-white border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <p className="text-gray-900 font-bold text-sm">Detection Log</p>
          <span className="text-gray-400 text-xs bg-gray-50 border border-gray-200 px-2 py-0.5">
            {filtered.length} entries
          </span>
        </div>
        <div className="flex items-center gap-1">
          {['all', 'fire', 'poaching'].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1 text-xs font-bold uppercase tracking-wider transition-all
                ${filter === f
                  ? 'bg-green-700 text-white'
                  : 'text-gray-400 hover:text-gray-700 hover:bg-gray-50'}`}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {['Timestamp', 'Type', 'Detected', 'Sensor Value'].map(h => (
                <th key={h} className="text-left text-xs font-bold text-gray-400
                                       uppercase tracking-wider px-5 py-3">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-gray-300 py-12 text-sm">
                    No detection records found
                  </td>
                </tr>
              ) : filtered.map((log, i) => (
                <motion.tr key={log._id || i}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15, delay: i * 0.01 }}
                  className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3 text-gray-500 text-xs whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour12: true })}
                  </td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold
                                     uppercase tracking-wider bg-green-50 text-green-700 border border-green-200">
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500"/>
                      {log.type}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-bold ${log.detected ? 'text-red-600' : 'text-green-600'}`}>
                      {log.detected ? '● YES' : '○ NO'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-600 font-mono text-xs">{log.value}</td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
        <p className="text-gray-400 text-xs">Showing {filtered.length} of {logs.length} records</p>
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"/>
          <span className="text-gray-400 text-xs">Live — refreshes every 3s</span>
        </div>
      </div>
    </div>
  );
}

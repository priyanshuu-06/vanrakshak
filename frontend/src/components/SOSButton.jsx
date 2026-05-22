import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/client';

export default function SOSButton() {
  const [status, setStatus] = useState('idle'); // idle | sending | sent | error
  const [message, setMessage] = useState('');

  const triggerSOS = async () => {
    if (status === 'sending') return;
    const confirm = window.confirm(
      '🚨 SOS ALERT\n\nThis will immediately send a FIRE DETECTED alert and trigger a phone call to the ranger.\n\nAre you sure?'
    );
    if (!confirm) return;

    setStatus('sending');
    try {
      // Send fire alert to backend
      await api.post('/data', {
        type: 'fire',
        detected: true,
        value: 99,
        timestamp: new Date().toISOString(),
      });

      // Trigger manual call via backend
      await api.post('/sos', {
        triggeredBy: 'manual',
        message: 'SOS triggered manually by forest guard from dashboard',
      });

      setStatus('sent');
      setMessage('SOS sent! Rangers have been notified and a call has been triggered.');
      setTimeout(() => setStatus('idle'), 5000);
    } catch (err) {
      setStatus('error');
      setMessage('Failed to send SOS. Check your connection.');
      setTimeout(() => setStatus('idle'), 4000);
    }
  };

  return (
    <div className="flex flex-col items-start gap-3">
      <motion.button
        onClick={triggerSOS}
        disabled={status === 'sending' || status === 'sent'}
        whileTap={{ scale: 0.95 }}
        className={`flex items-center gap-3 px-6 py-3 font-bold text-sm uppercase tracking-widest
          transition-all duration-200 shadow-lg
          ${status === 'sent'
            ? 'bg-green-600 text-white cursor-default'
            : status === 'sending'
            ? 'bg-red-400 text-white cursor-wait'
            : 'bg-red-600 hover:bg-red-700 text-white cursor-pointer'
          }`}
      >
        {status === 'sending' ? (
          <>
            <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            Sending SOS...
          </>
        ) : status === 'sent' ? (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/>
            </svg>
            SOS Sent
          </>
        ) : (
          <>
            {/* SOS icon */}
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
            </svg>
            🚨 SOS — Fire Alert
          </>
        )}
      </motion.button>

      <AnimatePresence>
        {message && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`text-xs font-medium px-3 py-2 border
              ${status === 'error'
                ? 'bg-red-50 border-red-200 text-red-700'
                : 'bg-green-50 border-green-200 text-green-700'}`}
          >
            {message}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

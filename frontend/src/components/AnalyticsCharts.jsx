import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';

function fmtTick(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-200 shadow-lg px-4 py-3 text-xs">
      <p className="text-gray-400 mb-1">{new Date(label).toLocaleString()}</p>
      <p className="text-green-700 font-bold">Value: {payload[0]?.value}</p>
    </div>
  );
};

function Chart({ title, subtitle, data, img }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white border border-gray-100 shadow-sm overflow-hidden"
    >
      <div className="relative h-16 overflow-hidden">
        <img src={img} alt={title} className="w-full h-full object-cover opacity-40"/>
        <div className="absolute inset-0 bg-green-900/70 flex items-center justify-between px-5">
          <div>
            <p className="text-white font-bold text-sm">{title}</p>
            <p className="text-green-300 text-xs">{subtitle}</p>
          </div>
          <span className="text-green-300 text-xs">{data.length} readings</span>
        </div>
      </div>
      <div className="p-5">
        {data.length === 0 ? (
          <div className="h-40 flex items-center justify-center">
            <p className="text-gray-300 text-sm">No data in the last 24 hours</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={data} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id={`g-${title}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#15803d" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#15803d" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0"/>
              <XAxis dataKey="timestamp" tickFormatter={fmtTick}
                tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill: '#9ca3af', fontSize: 10 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Area type="monotone" dataKey="value"
                stroke="#15803d" strokeWidth={2}
                fill={`url(#g-${title})`}
                dot={false} activeDot={{ r: 4, fill: '#15803d', strokeWidth: 0 }}/>
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </motion.div>
  );
}

export default function AnalyticsCharts({ data }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Chart title="Fire Sensor Readings" subtitle="Thermal & smoke sensor data"
        data={data.fire} img="https://images.pexels.com/photos/51951/forest-fire-fire-smoke-conservation-51951.jpeg?auto=compress&cs=tinysrgb&w=800"/>
      <Chart title="Poaching Activity Readings" subtitle="Motion & acoustic sensor data"
        data={data.poaching} img="https://images.pexels.com/photos/167698/pexels-photo-167698.jpeg?auto=compress&cs=tinysrgb&w=800"/>
    </div>
  );
}

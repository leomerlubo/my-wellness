import React from 'react';
import { motion } from 'framer-motion';

export default function ProgressBar({ consumed, limit }) {
  const percentage = Math.min((consumed / limit) * 100, 100);
  const isWarning = consumed >= 1500;
  const isOver = consumed >= limit;
  
  const getGradient = () => {
    if (isOver) return 'bg-gradient-to-r from-red-400 to-red-500';
    if (isWarning) return 'bg-gradient-to-r from-orange-400 to-red-500';
    return 'bg-gradient-to-r from-indigo-400 to-indigo-600';
  };

  return (
    <div className="w-full">
      <div className="flex justify-between text-xs text-slate-400 mb-2">
        <span>0</span>
        <span className={isWarning ? 'text-orange-500 font-medium' : ''}>1500</span>
        <span>{limit}</span>
      </div>
      <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${getGradient()}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <div className="flex justify-between text-xs mt-2">
        <span className="text-slate-500">{consumed} consumed</span>
        <span className="text-slate-400">{limit - consumed > 0 ? limit - consumed : 0} remaining</span>
      </div>
    </div>
  );
}
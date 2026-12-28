import React from 'react';
import { motion } from 'framer-motion';

// Remaining balance bands scale with the user's current calorie limit.
function getBalanceColor(remaining, limit) {
  const ratio = Number(limit) > 0 ? remaining / limit : 0;
  if (ratio <= 5 / 12) return '#FF3030'; // 750 of 1800, inclusive
  if (ratio <= 0.50) return '#F97316';
  if (ratio <= 0.60) return '#F5D76E';
  if (ratio <= 0.70) return '#EAB308';
  if (ratio <= 0.80) return '#84CC16';
  if (ratio <= 0.90) return '#16A34A';
  return '#16C60C';
}

export default function CalorieCircle({ remaining, limit, consumed }) {
  const percentage = Number(limit) > 0
    ? Math.max(0, Math.min(consumed / limit * 100, 100))
    : 0;
  const balanceColor = getBalanceColor(remaining, limit);
  const circumference = 2 * Math.PI * 100;
  const strokeDashoffset = circumference - percentage / 100 * circumference;

  return (
    <div className="relative w-56 h-56 flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90">
        {/* Background circle */}
        <circle
          cx="112"
          cy="112"
          r="100"
          stroke="#e2e8f0"
          strokeWidth="12"
          fill="none" />
        
        {/* Progress circle */}
        <motion.circle
          cx="112"
          cy="112"
          r="100"
          stroke={balanceColor}
          strokeWidth="12"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: "easeOut" }} />
        
      </svg>
      
      <div className="absolute flex flex-col items-center justify-center">
        <motion.span
          className="font-bold text-4xl"
          style={{ color: balanceColor }}
          key={remaining}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}>
          
          {remaining}
        </motion.span>
        <span className="mt-1 text-base font-medium" style={{ color: balanceColor }}>calories left

        </span>
        <span className="text-xs mt-1 text-slate-500">
          Goal: {limit}
        </span>
      </div>
    </div>);

}
import React from 'react';
import { motion } from 'framer-motion';

export default function CalorieCircle({ remaining, limit, consumed, progressColor = '#4F46E5' }) {
  const percentage = Math.min(consumed / limit * 100, 100);
  const isWarning = consumed >= 1500;
  const isOver = consumed >= limit;

  const circumference = 2 * Math.PI * 100;
  const strokeDashoffset = circumference - percentage / 100 * circumference;

  const getColor = () => {
    if (isOver) return '#EF4444';
    if (isWarning) return '#F97316';
    return progressColor;
  };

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
          stroke={getColor()}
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
          className={`font-bold text-[hsl(var(--chart-4))] text-4xl ${isOver ? 'text-red-500' : ""}`}
          key={remaining}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}>
          
          {remaining}
        </motion.span>
        <span className="mt-1 text-base font-extralight text-[hsl(var(--chart-4))]">calories left

        </span>
        <span className="text-xs mt-1 text-[hsl(var(--chart-4))]">
          Goal: {limit}
        </span>
      </div>
    </div>);

}
import React from 'react';
import { motion } from 'framer-motion';
import { Check, Clock } from 'lucide-react';

const FASTING_STAGES = [
  {
    name: "Blood Sugar Drop",
    hours: 4,
    description: "Blood sugar levels begin to decrease",
    color: "bg-yellow-500",
    icon: "🍬"
  },
  {
    name: "Fat Burning",
    hours: 12,
    description: "Body starts using fat for energy",
    color: "bg-orange-500",
    icon: "🔥"
  },
  {
    name: "Ketosis",
    hours: 18,
    description: "Liver produces ketones for brain fuel",
    color: "bg-purple-500",
    icon: "⚡"
  },
  {
    name: "Autophagy",
    hours: 24,
    description: "Cellular cleanup and regeneration begins",
    color: "bg-green-500",
    icon: "🔄"
  },
  {
    name: "Deep Autophagy",
    hours: 48,
    description: "Enhanced cellular renewal and repair",
    color: "bg-blue-500",
    icon: "✨"
  },
  {
    name: "Growth Hormone Boost",
    hours: 72,
    description: "Significant increase in growth hormone",
    color: "bg-indigo-500",
    icon: "💪"
  }
];

export default function FastingStages({ elapsedHours }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-4">
        Fasting Stages
      </h3>
      {FASTING_STAGES.map((stage, index) => {
        const isCompleted = elapsedHours >= stage.hours;
        const isActive = elapsedHours >= (FASTING_STAGES[index - 1]?.hours || 0) && elapsedHours < stage.hours;
        const progress = isCompleted ? 100 : isActive ? ((elapsedHours - (FASTING_STAGES[index - 1]?.hours || 0)) / (stage.hours - (FASTING_STAGES[index - 1]?.hours || 0))) * 100 : 0;
        
        return (
          <motion.div
            key={stage.name}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className={`relative p-4 rounded-xl border transition-all ${
              isCompleted 
                ? 'bg-green-50 border-green-200' 
                : isActive 
                  ? 'bg-white border-indigo-300 shadow-md' 
                  : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center text-lg ${
                isCompleted ? 'bg-green-500' : isActive ? stage.color : 'bg-slate-300'
              }`}>
                {isCompleted ? <Check className="w-5 h-5 text-white" /> : stage.icon}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h4 className={`font-medium ${isCompleted ? 'text-green-700' : isActive ? 'text-slate-800' : 'text-slate-500'}`}>
                    {stage.name}
                  </h4>
                  <span className={`text-sm ${isCompleted ? 'text-green-600' : 'text-slate-400'}`}>
                    {stage.hours}h
                  </span>
                </div>
                <p className={`text-xs mt-1 ${isCompleted ? 'text-green-600' : isActive ? 'text-slate-600' : 'text-slate-400'}`}>
                  {stage.description}
                </p>
                {isActive && (
                  <div className="mt-2">
                    <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full ${stage.color}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5 }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}

export { FASTING_STAGES };
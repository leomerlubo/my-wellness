import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Dumbbell } from 'lucide-react';
import { Input } from "@/components/ui/input";

const DEFAULT_ACTIVITIES = [
  { name: 'Walking (slow pace)', speed_kmh: '3-4', calories_per_hour: 200 },
  { name: 'Walking (normal pace)', speed_kmh: '4-5', calories_per_hour: 280 },
  { name: 'Walking (brisk)', speed_kmh: '5.5-6.5', calories_per_hour: 350 },
  { name: 'Jogging (light)', speed_kmh: '6-8', calories_per_hour: 450 },
  { name: 'Running (moderate)', speed_kmh: '8-10', calories_per_hour: 600 },
  { name: 'Running (fast)', speed_kmh: '10-12', calories_per_hour: 750 },
  { name: 'Biking (leisure)', speed_kmh: '10-15', calories_per_hour: 300 },
  { name: 'Biking (moderate)', speed_kmh: '15-20', calories_per_hour: 450 },
  { name: 'Biking (vigorous)', speed_kmh: '20-25', calories_per_hour: 600 },
  { name: 'Swimming (leisure)', speed_kmh: '-', calories_per_hour: 400 },
  { name: 'Swimming (laps)', speed_kmh: '-', calories_per_hour: 550 },
  { name: 'Hiking', speed_kmh: '3-5', calories_per_hour: 400 },
  { name: 'Yoga', speed_kmh: '-', calories_per_hour: 180 },
  { name: 'Weight Training', speed_kmh: '-', calories_per_hour: 350 },
  { name: 'Dancing', speed_kmh: '-', calories_per_hour: 350 },
  { name: 'Jump Rope', speed_kmh: '-', calories_per_hour: 700 },
  { name: 'Daily Chores', speed_kmh: '-', calories_per_hour: 200 },
  { name: 'Gardening', speed_kmh: '-', calories_per_hour: 250 },
];

export default function ActivityPickerModal({ isOpen, onClose, onSelect, savedActivities = [] }) {
  const [search, setSearch] = useState('');

  const allActivities = [...savedActivities, ...DEFAULT_ACTIVITIES];
  
  const filteredActivities = allActivities.filter(a => 
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (activity) => {
    onSelect(activity);
    setSearch('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 mx-auto max-w-md"
            initial={{ opacity: 0, scale: 0.95, y: "-45%" }}
            animate={{ opacity: 1, scale: 1, y: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, y: "-45%" }}
          >
            <div className="bg-white rounded-3xl shadow-2xl p-6 max-h-[70vh] flex flex-col">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-slate-800">Select Activity</h2>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search activities..."
                  className="pl-10 h-11 rounded-xl"
                />
              </div>

              <div className="overflow-y-auto flex-1 space-y-2">
                {filteredActivities.map((activity, index) => (
                  <motion.button
                    key={`${activity.name}-${index}`}
                    onClick={() => handleSelect(activity)}
                    className="w-full p-3 bg-slate-50 hover:bg-emerald-50 rounded-xl flex items-center justify-between transition-colors text-left"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.02 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-emerald-100 rounded-lg">
                        <Dumbbell className="w-4 h-4 text-emerald-600" />
                      </div>
                      <div>
                        <p className="font-medium text-slate-700">{activity.name}</p>
                        {activity.speed_kmh && activity.speed_kmh !== '-' && (
                          <p className="text-xs text-slate-400">{activity.speed_kmh} km/h</p>
                        )}
                      </div>
                    </div>
                    <span className="text-emerald-600 font-semibold text-sm">
                      ~{activity.calories_per_hour}/hr
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
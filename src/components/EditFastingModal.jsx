import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Clock } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format } from 'date-fns';

export default function EditFastingModal({ isOpen, onClose, session, onSave }) {
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');

  useEffect(() => {
    if (session) {
      const start = new Date(session.start_time);
      setStartDate(format(start, 'yyyy-MM-dd'));
      setStartTime(format(start, 'HH:mm'));
      
      if (session.end_time) {
        const end = new Date(session.end_time);
        setEndDate(format(end, 'yyyy-MM-dd'));
        setEndTime(format(end, 'HH:mm'));
      } else {
        setEndDate('');
        setEndTime('');
      }
    }
  }, [session]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newStartTime = new Date(`${startDate}T${startTime}:00`);
    let newEndTime = null;
    let durationMinutes = null;
    
    if (endDate && endTime) {
      newEndTime = new Date(`${endDate}T${endTime}:00`);
      durationMinutes = Math.floor((newEndTime - newStartTime) / (1000 * 60));
    }
    
    onSave({
      ...session,
      start_time: newStartTime.toISOString(),
      end_time: newEndTime?.toISOString() || null,
      duration_minutes: durationMinutes
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && session && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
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
            transition={{ duration: 0.2 }}
          >
            <div className="bg-white rounded-3xl shadow-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-50">
                    <Clock className="w-5 h-5 text-indigo-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-slate-800">
                    Edit Fasting Session
                  </h2>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="text-slate-600 text-sm font-medium">Start Time</Label>
                  <div className="grid grid-cols-2 gap-2 mt-1.5">
                    <Input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="h-12 rounded-xl border-slate-200"
                    />
                    <Input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="h-12 rounded-xl border-slate-200"
                    />
                  </div>
                </div>

                {session.status === 'completed' && (
                  <div>
                    <Label className="text-slate-600 text-sm font-medium">End Time</Label>
                    <div className="grid grid-cols-2 gap-2 mt-1.5">
                      <Input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="h-12 rounded-xl border-slate-200"
                      />
                      <Input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="h-12 rounded-xl border-slate-200"
                      />
                    </div>
                  </div>
                )}
                
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium"
                >
                  Save Changes
                </Button>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
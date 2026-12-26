import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Utensils, Dumbbell } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function EditEntryModal({ isOpen, onClose, entry, onSave }) {
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');

  useEffect(() => {
    if (entry) {
      setName(entry.name || '');
      setCalories(entry.calories?.toString() || '');
    }
  }, [entry]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !calories) return;
    
    onSave({
      ...entry,
      name,
      calories: parseInt(calories)
    });
    onClose();
  };

  const isFood = entry?.type === 'food';

  return (
    <AnimatePresence>
      {isOpen && entry && (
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
                  <div className={`p-2 rounded-xl ${isFood ? 'bg-indigo-50' : 'bg-emerald-50'}`}>
                    {isFood ? (
                      <Utensils className="w-5 h-5 text-indigo-600" />
                    ) : (
                      <Dumbbell className="w-5 h-5 text-emerald-600" />
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-slate-800">
                    Edit {isFood ? 'Food' : 'Activity'}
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
                  <Label className="text-slate-600 text-sm">Name</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1.5 h-12 rounded-xl border-slate-200"
                  />
                </div>
                
                <div>
                  <Label className="text-slate-600 text-sm">
                    Calories {isFood ? 'consumed' : 'burned'}
                  </Label>
                  <Input
                    type="number"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    className="mt-1.5 h-12 rounded-xl border-slate-200"
                  />
                </div>
                
                <Button
                  type="submit"
                  className={`w-full h-12 rounded-xl text-white font-medium ${
                    isFood ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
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
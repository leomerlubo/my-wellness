import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Utensils, Search } from 'lucide-react';
import { useState } from 'react';
import { Input } from "@/components/ui/input";

export default function MenuPickerModal({ isOpen, onClose, menus, onSelect }) {
  const [search, setSearch] = useState('');

  const sortedMenus = [...menus]
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter(m => m.name.toLowerCase().includes(search.toLowerCase()));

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
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-50">
                    <Utensils className="w-5 h-5 text-indigo-600" />
                  </div>
                  <h2 className="text-lg font-semibold text-slate-800">
                    Saved Menus
                  </h2>
                </div>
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
                  placeholder="Search menus..."
                  className="pl-10 h-10 rounded-xl"
                />
              </div>

              <div className="flex-1 overflow-y-auto space-y-2">
                {sortedMenus.length === 0 ? (
                  <div className="text-center py-8 text-slate-400">
                    <Utensils className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="text-sm">
                      {menus.length === 0 ? 'No saved menus' : 'No matching menus'}
                    </p>
                  </div>
                ) : (
                  sortedMenus.map((menu) => (
                    <button
                      key={menu.id}
                      onClick={() => {
                        onSelect(menu);
                        onClose();
                      }}
                      className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-indigo-50 rounded-xl transition-colors text-left"
                    >
                      <span className="font-medium text-slate-700">{menu.name}</span>
                      <span className="text-sm text-indigo-600 font-medium">{menu.default_calories} cal</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
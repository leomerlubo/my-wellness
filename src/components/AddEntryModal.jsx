import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Utensils, Dumbbell, BookOpen } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wellness } from '@/api/wellnessClient';
import MenuPickerModal from './MenuPickerModal';
import ActivityPickerModal from './ActivityPickerModal';
import { estimateActivityCalories } from '@/lib/activityCalories';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function AddEntryModal({ isOpen, onClose, onSubmit, type, selectedDate, weightKg }) {
  const [name, setName] = useState('');
  const [calories, setCalories] = useState('');
  const [hours, setHours] = useState('0');
  const [minutes, setMinutes] = useState('30');
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [manualActivityCalories, setManualActivityCalories] = useState(false);
  const [showMenuPicker, setShowMenuPicker] = useState(false);
  const [showActivityPicker, setShowActivityPicker] = useState(false);
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const [pendingEntry, setPendingEntry] = useState(null);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const queryClient = useQueryClient();

  const { data: menus = [] } = useQuery({
    queryKey: ['savedMenus'],
    queryFn: () => wellness.entities.SavedMenu.list(),
  });

  const { data: savedActivities = [] } = useQuery({
    queryKey: ['savedActivities'],
    queryFn: () => wellness.entities.SavedActivity.list(),
  });

  const createMenuMutation = useMutation({
    mutationFn: (data) => wellness.entities.SavedMenu.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedMenus'] });
    },
  });

  const isFood = type === 'food';

  const autocompleteMatches = isFood && name.trim().length > 0
    ? menus.filter(m => m.name.toLowerCase().includes(name.toLowerCase()))
    : [];

  const estimatedCalories = estimateActivityCalories(selectedActivity, weightKg, hours, minutes);
  const hasAutoEstimate = !isFood && selectedActivity && !manualActivityCalories;
  const displayedCalories = hasAutoEstimate ? (estimatedCalories === null ? '' : String(estimatedCalories)) : calories;

  const handleActivitySelect = (activity) => {
    setSelectedActivity(activity);
    setName(activity.name);
    setManualActivityCalories(false);
    setCalories('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || displayedCalories === '' || !Number.isFinite(Number(displayedCalories)) || Number(displayedCalories) < 0) return;
    if (!isFood && Number(hours || 0) * 60 + Number(minutes || 0) <= 0) return;
    
    const entry = {
      type,
      name,
      calories: parseInt(displayedCalories, 10),
      date: selectedDate || new Date().toISOString().split('T')[0]
    };

    if (type === 'food') {
      const existingMenu = menus.find(m => m.name.toLowerCase() === name.toLowerCase());
      if (!existingMenu) {
        setPendingEntry(entry);
        setShowSavePrompt(true);
        return;
      }
    }
    
    submitEntry(entry);
  };

  const submitEntry = (entry) => {
    onSubmit(entry);
    resetForm();
    onClose();
  };

  const resetForm = () => {
    setName('');
    setCalories('');
    setHours('0');
    setMinutes('30');
    setSelectedActivity(null);
    setManualActivityCalories(false);
  };

  const handleSaveAndSubmit = () => {
    if (pendingEntry) {
      createMenuMutation.mutate({
        name: pendingEntry.name,
        default_calories: pendingEntry.calories
      });
      submitEntry(pendingEntry);
    }
    setShowSavePrompt(false);
    setPendingEntry(null);
  };

  const handleSkipSave = () => {
    if (pendingEntry) {
      submitEntry(pendingEntry);
    }
    setShowSavePrompt(false);
    setPendingEntry(null);
  };

  const handleMenuSelect = (menu) => {
    setName(menu.name);
    setCalories(menu.default_calories.toString());
  };

  return (
    <AnimatePresence>
      {isOpen && (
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
                    {isFood ? 'Log Food' : 'Log Activity'}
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
                  <div className="flex items-center justify-between">
                    <Label className="text-slate-600 text-sm">
                      {isFood ? 'What did you eat?' : 'What activity?'}
                    </Label>
                    {isFood && menus.length > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowMenuPicker(true)}
                        className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 gap-1 h-7 px-2"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Menu
                      </Button>
                    )}
                    {!isFood && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowActivityPicker(true)}
                        className="text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 gap-1 h-7 px-2"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Activities
                      </Button>
                    )}
                  </div>
                  <div className="relative mt-1.5">
                    <Input
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        setShowAutocomplete(true);
                        if (!isFood && selectedActivity && e.target.value !== selectedActivity.name) {
                          setCalories(displayedCalories);
                          setSelectedActivity(null);
                          setManualActivityCalories(false);
                        }
                      }}
                      onFocus={() => setShowAutocomplete(true)}
                      onBlur={() => setTimeout(() => setShowAutocomplete(false), 150)}
                      placeholder={isFood ? "e.g., Chicken Salad" : "e.g., Walking"}
                      className="h-12 rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
                      autoComplete="off"
                    />
                    {isFood && showAutocomplete && autocompleteMatches.length > 0 && (
                      <div className="absolute z-10 left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden max-h-48 overflow-y-auto">
                        {autocompleteMatches.map((menu) => (
                          <button
                            key={menu.id}
                            type="button"
                            onMouseDown={() => {
                              setName(menu.name);
                              setCalories(menu.default_calories.toString());
                              setShowAutocomplete(false);
                            }}
                            className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-indigo-50 text-left transition-colors"
                          >
                            <span className="text-sm text-slate-700 truncate">{menu.name}</span>
                            <span className="text-xs text-indigo-500 font-medium ml-2 shrink-0">{menu.default_calories} kcal</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Duration for Activity */}
                {!isFood && (
                  <div>
                    <Label className="text-slate-600 text-sm">Duration</Label>
                    <div className="grid grid-cols-2 gap-2 mt-1.5">
                      <div>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            value={hours}
                            onChange={(e) => setHours(e.target.value)}
                            className="h-12 rounded-xl border-slate-200"
                          />
                          <span className="text-slate-500 text-sm">hrs</span>
                        </div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            max="59"
                            value={minutes}
                            onChange={(e) => setMinutes(e.target.value)}
                            className="h-12 rounded-xl border-slate-200"
                          />
                          <span className="text-slate-500 text-sm">min</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                
                <div>
                  <Label className="text-slate-600 text-sm">
                    Calories {isFood ? 'consumed' : 'burned'}
                    {hasAutoEstimate && (
                      <span className="text-slate-400 font-normal"> ({selectedActivity.met != null ? 'estimated active calories' : 'estimated from saved rate'})</span>
                    )}
                  </Label>
                  <Input
                    type="number"
                    min="0"
                    value={displayedCalories}
                    onChange={(e) => {
                      setCalories(e.target.value);
                      if (!isFood && selectedActivity) setManualActivityCalories(true);
                    }}
                    placeholder="e.g., 350"
                    className="mt-1.5 h-12 rounded-xl border-slate-200 focus:border-indigo-500 focus:ring-indigo-500"
                  />
                  {!isFood && selectedActivity?.met != null && estimatedCalories === null && (
                    <p className="mt-1 text-xs text-slate-500">Set your weight in Profile for an estimate, or enter calories manually.</p>
                  )}
                  {!isFood && selectedActivity && manualActivityCalories && estimatedCalories !== null && (
                    <button type="button" className="mt-1 text-xs text-emerald-600" onClick={() => setManualActivityCalories(false)}>Use estimate ({estimatedCalories} kcal)</button>
                  )}
                </div>
                
                <Button
                  type="submit"
                  className={`w-full h-12 rounded-xl text-white font-medium transition-all ${
                    isFood 
                      ? 'bg-indigo-600 hover:bg-indigo-700' 
                      : 'bg-emerald-600 hover:bg-emerald-700'
                  }`}
                >
                  {isFood ? 'Add Food Entry' : 'Add Activity'}
                </Button>
              </form>
            </div>
          </motion.div>

          <MenuPickerModal
            isOpen={showMenuPicker}
            onClose={() => setShowMenuPicker(false)}
            menus={menus}
            onSelect={handleMenuSelect}
          />

          <ActivityPickerModal
            isOpen={showActivityPicker}
            onClose={() => setShowActivityPicker(false)}
            onSelect={handleActivitySelect}
            savedActivities={savedActivities}
            weightKg={weightKg}
          />

          <AlertDialog open={showSavePrompt} onOpenChange={setShowSavePrompt}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Save to Menu?</AlertDialogTitle>
                <AlertDialogDescription>
                  "{pendingEntry?.name}" is not in your saved menus. Would you like to save it for quick access later?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={handleSkipSave}>No, just log it</AlertDialogCancel>
                <AlertDialogAction onClick={handleSaveAndSubmit} className="bg-indigo-600 hover:bg-indigo-700">
                  Yes, save it
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </AnimatePresence>
  );
}
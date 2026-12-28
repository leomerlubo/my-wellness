import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wellness } from '@/api/wellnessClient';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ChevronLeft, ChevronRight, Settings, Timer, Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from 'date-fns';
import CalorieCircle from '@/components/CalorieCircle';
import AddEntryModal from '@/components/AddEntryModal';
import EditEntryModal from '@/components/EditEntryModal';
import EntryList from '@/components/EntryList';
import FastingTimer from '@/components/fasting/FastingTimer';
import FastingStages from '@/components/fasting/FastingStages';
import FastingHistory from '@/components/fasting/FastingHistory';
import EditFastingModal from '@/components/EditFastingModal';
import TimerModal from '@/components/timer/TimerModal';

import { getDailyCalorieLimit } from '@/lib/dailyCalorieLimit';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
// Manila / Philippines is always UTC+8 (no DST)
const MANILA_TIMEZONE_OFFSET = 8;

const AUTO_HASHTAGS = [
"#ProtectYourPeace", "#SelfLoveJourney", "#MindfulEating", "#HealthyHabits",
"#NourishYourself", "#WellnessWarrior", "#BodyPositive", "#SelfCareFirst",
"#HealthyMindset", "#LoveYourself", "#MindBodySoul", "#WellnessJourney",
"#HealthyChoices", "#SelfLoveClub", "#NutritionMatters", "#BalancedLife",
"#WellnessVibes", "#HealthyLiving", "#SelfCareDay", "#MindfulLiving",
"#PositiveVibes", "#HealthFirst", "#LoveYourBody", "#WellnessGoals",
"#SelfLoveDaily", "#HealthyLifestyle", "#MindfulMoments", "#NourishToFlourish",
"#WellnessWednesday", "#SelfCareSunday", "#HealthyAndHappy"];


const getHashtag = (user) => {
  if (!user) return "#ProtectYourPeace";
  if (user.hashtag_mode === 'manual' && user.custom_hashtag) {
    return user.custom_hashtag.startsWith('#') ? user.custom_hashtag : `#${user.custom_hashtag}`;
  }
  // Use Manila date for hashtag rotation
  const manilaDate = getManilaDate();
  const dayOfMonth = manilaDate.getUTCDate();
  return AUTO_HASHTAGS[(dayOfMonth - 1) % AUTO_HASHTAGS.length];
};

// Returns the current Date object adjusted to Manila time (UTC+8)
// Always converts from UTC to avoid device timezone double-conversion
const getManilaDate = () => {
  const utcMs = Date.now();
  return new Date(utcMs + MANILA_TIMEZONE_OFFSET * 60 * 60 * 1000);
};

// Returns a YYYY-MM-DD string for a JS Date, interpreted in Manila time (UTC+8)
// Converts from UTC directly — device local timezone is irrelevant
const toManilaDateString = (date) => {
  const manilaMs = date.getTime() + MANILA_TIMEZONE_OFFSET * 60 * 60 * 1000;
  return new Date(manilaMs).toISOString().split('T')[0];
};

export default function Home() {
  const [modalType, setModalType] = useState(null);
  const [editingEntry, setEditingEntry] = useState(null);
  const [limitEdit, setLimitEdit] = useState(null);
  const [limitDraft, setLimitDraft] = useState('');
  const [editingFasting, setEditingFasting] = useState(null);
  const [showTimerModal, setShowTimerModal] = useState(false);
  const urlParams = new URLSearchParams(window.location.search);
  const initialTab = urlParams.get('tab') || 'calories';
  const [activeTab, setActiveTab] = useState(initialTab);
  const [fastingElapsedHours, setFastingElapsedHours] = useState(0);
  const queryClient = useQueryClient();

  // Selected date for calendar nav — stored as a plain Date at Manila midnight
  // We derive the date string via toManilaDateString which adds +8h offset from UTC
  const [selectedDate, setSelectedDate] = useState(() => {
    // Use today's Manila date as a UTC-based date (no local timezone involved)
    const manilaDateStr = toManilaDateString(new Date());
    return new Date(manilaDateStr + 'T00:00:00Z');
  });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => wellness.auth.me()
  });

  const colors = user?.custom_colors || {
    background: '#f8fafc',
    primary: '#4f46e5',
    secondary: '#10b981',
    tabBackground: '#f1f5f9',
    tabActive: '#ffffff',
    textPrimary: '#1e293b',
    textSecondary: '#64748b',
    progressBar: '#4f46e5',
    buttonFood: '#4f46e5',
    buttonActivity: '#10b981'
  };

  // The date string used for filtering/logging — always in Manila time
  const [todayManila, setTodayManila] = useState(() => toManilaDateString(new Date()));
  // The date string for the selected day (calendar picker uses local dates, convert to Manila)
  const selectedDateString = toManilaDateString(selectedDate);
  const isToday = selectedDateString === todayManila;
  const dailyLimit = getDailyCalorieLimit(user, selectedDateString);

  // Stay on a historical date when viewing it. If viewing today, advance
  // to the next Manila day at midnight, including after resuming the app.
  useEffect(() => {
    const checkMidnight = () => {
      const newToday = toManilaDateString(new Date());
      if (newToday !== todayManila) {
        setTodayManila(newToday);
        setSelectedDate(previous => toManilaDateString(previous) === todayManila
          ? new Date(newToday + 'T00:00:00Z') : previous);
        queryClient.invalidateQueries({ queryKey: ['calorieEntries'] });
        queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      }
    };
    checkMidnight();
    const interval = setInterval(checkMidnight, 1000);
    window.addEventListener('focus', checkMidnight);
    document.addEventListener('visibilitychange', checkMidnight);
    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', checkMidnight);
      document.removeEventListener('visibilitychange', checkMidnight);
    };
  }, [todayManila, queryClient]);

  const dailyLimitMutation = useMutation({
    mutationFn: ({ date, limit }) => wellness.auth.setDailyLimit(date, limit),
    onSuccess: (updatedProfile) => {
      queryClient.setQueryData(['currentUser'], updatedProfile);
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      setLimitEdit(null);
    }
  });

  const openDailyLimit = () => {
    dailyLimitMutation.reset();
    setLimitDraft(String(dailyLimit));
    setLimitEdit(selectedDateString);
  };

  const goToPreviousDay = () => {
    const currentStr = toManilaDateString(selectedDate);
    const prev = new Date(currentStr + 'T00:00:00Z');
    prev.setUTCDate(prev.getUTCDate() - 1);
    setSelectedDate(prev);
  };

  const goToNextDay = () => {
    const currentStr = toManilaDateString(selectedDate);
    const next = new Date(currentStr + 'T00:00:00Z');
    next.setUTCDate(next.getUTCDate() + 1);
    setSelectedDate(next);
  };

  const handleDateSelect = (date) => {
    if (date) {
      // Calendar selection is a calendar day, not a timestamp. Preserve the chosen day.
      const str = format(date, 'yyyy-MM-dd');
      setSelectedDate(new Date(str + 'T00:00:00Z'));
    }
  };

  // Calorie entries — filtered by Manila date string
  const { data: entries = [], isLoading } = useQuery({
    queryKey: ['calorieEntries', selectedDateString],
    queryFn: () => wellness.entities.CalorieEntry.filter({ date: selectedDateString }),
    refetchInterval: 60000,
    refetchIntervalInBackground: false
  });

  // Fasting sessions
  const { data: fastingSessions = [] } = useQuery({
    queryKey: ['fastingSessions'],
    queryFn: () => wellness.entities.FastingSession.list('-created_date')
  });

  // Timer sessions
  const { data: timerSessions = [] } = useQuery({
    queryKey: ['timerSessions'],
    queryFn: () => wellness.entities.TimerSession.list('-created_date')
  });

  const activeSession = fastingSessions.find((s) => s.status === 'active');
  const activeTimer = timerSessions.find((s) => s.status === 'running' || s.status === 'paused');

  useEffect(() => {
    if (!activeSession) {
      setFastingElapsedHours(0);
      return;
    }
    const calculateElapsed = () => {
      const start = new Date(activeSession.start_time);
      const now = new Date();
      setFastingElapsedHours((now - start) / (1000 * 60 * 60));
    };
    calculateElapsed();
    const interval = setInterval(calculateElapsed, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  const createEntryMutation = useMutation({
    mutationFn: (data) => wellness.entities.CalorieEntry.create(data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calorieEntries', selectedDateString] })
  });

  const updateEntryMutation = useMutation({
    mutationFn: ({ id, data }) => wellness.entities.CalorieEntry.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calorieEntries', selectedDateString] })
  });

  const deleteEntryMutation = useMutation({
    mutationFn: (id) => wellness.entities.CalorieEntry.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['calorieEntries', selectedDateString] })
  });

  const startFastingMutation = useMutation({
    mutationFn: (startTime) => wellness.entities.FastingSession.create({ start_time: startTime, status: 'active' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fastingSessions'] })
  });

  const stopFastingMutation = useMutation({
    mutationFn: (endTime) => {
      const start = new Date(activeSession.start_time);
      const end = new Date(endTime);
      const durationMinutes = Math.floor((end - start) / (1000 * 60));
      return wellness.entities.FastingSession.update(activeSession.id, {
        end_time: endTime,
        duration_minutes: durationMinutes,
        status: 'completed'
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fastingSessions'] })
  });

  const updateFastingMutation = useMutation({
    mutationFn: ({ id, data }) => wellness.entities.FastingSession.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fastingSessions'] })
  });

  const deleteFastingMutation = useMutation({
    mutationFn: (id) => wellness.entities.FastingSession.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['fastingSessions'] })
  });

  // Timer mutations
  const startTimerMutation = useMutation({
    mutationFn: () => wellness.entities.TimerSession.create({
      start_time: new Date().toISOString(),
      accumulated_seconds: 0,
      status: 'running'
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timerSessions'] })
  });

  const pauseTimerMutation = useMutation({
    mutationFn: () => {
      const start = new Date(activeTimer.start_time);
      const now = new Date();
      const additionalSeconds = Math.floor((now - start) / 1000);
      const totalAccumulated = (activeTimer.accumulated_seconds || 0) + additionalSeconds;
      return wellness.entities.TimerSession.update(activeTimer.id, {
        paused_at: now.toISOString(),
        accumulated_seconds: totalAccumulated,
        status: 'paused'
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timerSessions'] })
  });

  const resumeTimerMutation = useMutation({
    mutationFn: () => wellness.entities.TimerSession.update(activeTimer.id, {
      start_time: new Date().toISOString(),
      paused_at: null,
      status: 'running'
    }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timerSessions'] })
  });

  const stopTimerMutation = useMutation({
    mutationFn: () => wellness.entities.TimerSession.update(activeTimer.id, { status: 'stopped' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['timerSessions'] })
  });

  const handleEditEntry = (entry) => setEditingEntry(entry);
  const handleSaveEntry = (updatedEntry) => {
    updateEntryMutation.mutate({ id: updatedEntry.id, data: updatedEntry });
  };

  const handleEditFasting = (session) => setEditingFasting(session);
  const handleSaveFasting = (updatedSession) => {
    updateFastingMutation.mutate({ id: updatedSession.id, data: updatedSession });
  };

  const foodCalories = entries.filter((e) => e.type === 'food').reduce((sum, e) => sum + e.calories, 0);
  const activityCalories = entries.filter((e) => e.type === 'activity').reduce((sum, e) => sum + e.calories, 0);
  const netCalories = foodCalories - activityCalories;
  const remaining = dailyLimit - netCalories;

  return (
    <div className="min-h-screen" style={{ backgroundColor: colors.background }}>
      <div className="max-w-md mx-auto px-6 py-8">
        {/* Header */}
        <motion.div className="mb-4" initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between">
            <div className="w-10" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              {getHashtag(user)}
            </h1>
            <div className="flex gap-2">
              <button
                onClick={() => setShowTimerModal(true)}
                className="relative w-10 h-10 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center hover:bg-slate-50 transition-colors">
                
                <Timer className="w-5 h-5 text-slate-600" />
                {activeTimer &&
                <span className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full animate-pulse border-2 border-white" />
                }
              </button>
              <Link to={createPageUrl(`Settings?tab=${activeTab}`)}>
                <button className="w-10 h-10 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center hover:bg-slate-50 transition-colors">
                  <Settings className="w-5 h-5 text-slate-600" />
                </button>
              </Link>
            </div>
          </div>
          {user?.name &&
          <p className="text-center text-sm mt-1 text-[hsl(var(--chart-4))]">
              {(() => {
              const hour = getManilaDate().getUTCHours();
              if (hour < 12) return 'Good Morning';
              if (hour < 18) return 'Good Afternoon';
              return 'Good Evening';
            })()}, <span className="font-medium text-slate-700">{user.name}</span>
            </p>
          }
        </motion.div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4 h-14 p-1 rounded-2xl" style={{ backgroundColor: colors.tabBackground }}>
            <TabsTrigger value="calories" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm text-base font-medium">
              Calories
            </TabsTrigger>
            <TabsTrigger value="fasting" className="rounded-xl data-[state=active]:bg-white data-[state=active]:shadow-sm text-base font-medium relative">
              Fasting
              {activeSession && <span className="absolute top-2 right-2 w-2 h-2 bg-green-500 rounded-full animate-pulse" />}
            </TabsTrigger>
          </TabsList>

          {/* Calories Tab */}
          <TabsContent value="calories" className="mt-0">
            <AnimatePresence mode="wait">
              <motion.div key="calories" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                {/* Date Navigation */}
                <div className="flex items-center justify-center gap-2 mb-4">
                  <Button variant="outline" size="icon" onClick={goToPreviousDay} className="h-9 w-9 rounded-full border-slate-200 hover:bg-slate-50">
                    <ChevronLeft className="w-4 h-4 text-slate-600" />
                  </Button>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="h-9 w-36 rounded-full border-slate-200 hover:bg-slate-50">
                        <span className="text-sm font-medium text-slate-700">
                          {isToday ? `Today: ${format(new Date(selectedDateString + 'T12:00:00'), 'MMM d')}` : format(new Date(selectedDateString + 'T12:00:00'), 'MMM d, yyyy')}
                        </span>
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="center">
                      <Calendar mode="single" selected={new Date(selectedDateString + 'T12:00:00')} onSelect={handleDateSelect} initialFocus disabled={(date) => format(date, 'yyyy-MM-dd') > todayManila} />
                    </PopoverContent>
                  </Popover>
                  <Button variant="outline" size="icon" onClick={goToNextDay} disabled={isToday} className="h-9 w-9 rounded-full border-slate-200 hover:bg-slate-50 disabled:opacity-30">
                    <ChevronRight className="w-4 h-4 text-slate-600" />
                  </Button>
                </div>

                {/* Calorie Circle */}
                <motion.div className="flex justify-center mb-4" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.1 }}>
                  <CalorieCircle remaining={remaining} limit={dailyLimit} consumed={netCalories > 0 ? netCalories : 0} />
                </motion.div>

                {selectedDateString < todayManila && (
                  <div className="flex justify-center -mt-2 mb-4">
                    <Button variant="ghost" size="sm" onClick={openDailyLimit} disabled={!user} className="gap-1.5 text-slate-600">
                      <Pencil className="w-3.5 h-3.5" /> Edit day's limit
                    </Button>
                  </div>
                )}

                {/* Stats Row */}
                <motion.div className="grid grid-cols-2 gap-3 mb-4" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                  <div className="bg-indigo-50 rounded-2xl p-3 text-center">
                    <p className="text-2xl font-semibold text-indigo-600">{foodCalories}</p>
                    <p className="text-xs text-indigo-400 uppercase tracking-wide">Consumed</p>
                  </div>
                  <div className="bg-emerald-50 rounded-2xl p-3 text-center">
                    <p className="text-2xl font-semibold text-emerald-600">{activityCalories}</p>
                    <p className="text-xs text-emerald-400 uppercase tracking-wide">Burned</p>
                  </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div className="grid grid-cols-2 gap-3 mb-6" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <Button onClick={() => setModalType('food')} className="h-24 rounded-2xl text-white font-light text-xs tracking-widest uppercase" style={{ backgroundColor: colors.buttonFood }}>
                    <Plus className="w-4 h-4 mr-1" />
                    FOOD
                  </Button>
                  <Button onClick={() => setModalType('activity')} className="h-24 rounded-2xl text-white font-light text-xs tracking-widest uppercase" style={{ backgroundColor: colors.buttonActivity }}>
                    <Plus className="w-4 h-4 mr-1" />
                    ACTIVITY
                  </Button>
                </motion.div>

                {/* Entry List */}
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                  <h2 className="text-sm font-medium text-slate-500 uppercase tracking-wide mb-3">
                    {isToday ? "Today's Log" : `Log for ${format(new Date(selectedDateString + 'T12:00:00'), 'MMM d, yyyy')}`}
                  </h2>
                  <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
                    {isLoading ?
                    <div className="text-center py-8 text-slate-400"><div className="animate-pulse">Loading...</div></div> :

                    <EntryList entries={entries} onDelete={(id) => deleteEntryMutation.mutate(id)} onEdit={handleEditEntry} />
                    }
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </TabsContent>

          {/* Fasting Tab */}
          <TabsContent value="fasting" className="mt-0">
            <AnimatePresence mode="wait">
              <motion.div key="fasting" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100 mb-6">
                  <FastingTimer
                    activeSession={activeSession}
                    onStart={(startTime) => startFastingMutation.mutate(startTime)}
                    onStop={(endTime) => stopFastingMutation.mutate(endTime)}
                    timezoneOffset={MANILA_TIMEZONE_OFFSET} />
                  
                </div>

                {activeSession &&
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100 mb-6">
                    <FastingStages elapsedHours={fastingElapsedHours} />
                  </motion.div>
                }

                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-sm border border-slate-100">
                  <FastingHistory sessions={fastingSessions} onDelete={(id) => deleteFastingMutation.mutate(id)} onEdit={handleEditFasting} />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modals */}
      <Dialog open={limitEdit !== null} onOpenChange={open => { if (!open && !dailyLimitMutation.isPending) setLimitEdit(null); }}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Edit daily calorie limit</DialogTitle></DialogHeader>
          <form onSubmit={event => {
            event.preventDefault();
            const limit = Number(limitDraft);
            if (limitEdit && Number.isFinite(limit) && limit > 0) dailyLimitMutation.mutate({ date: limitEdit, limit });
          }} className="space-y-4">
            <p className="text-sm text-slate-500">
              {limitEdit ? format(new Date(limitEdit + 'T12:00:00'), 'MMM d, yyyy') : ''} · Only this date will change.
            </p>
            <label className="block text-sm font-medium text-slate-700">
              Limit (kcal)
              <Input type="number" min="1" step="1" required value={limitDraft} onChange={event => setLimitDraft(event.target.value)} className="mt-2" disabled={dailyLimitMutation.isPending} />
            </label>
            {dailyLimitMutation.isError && <p role="alert" className="text-sm text-red-600">{dailyLimitMutation.error?.message || 'Unable to save. Try again.'}</p>}
            <DialogFooter>
              {limitEdit && user?.calorie_limit_overrides?.[limitEdit] != null && (
                <Button type="button" variant="outline" disabled={dailyLimitMutation.isPending} onClick={() => dailyLimitMutation.mutate({ date: limitEdit, limit: null })}>Restore original</Button>
              )}
              <Button type="submit" disabled={dailyLimitMutation.isPending || !Number.isFinite(Number(limitDraft)) || Number(limitDraft) <= 0}>{dailyLimitMutation.isPending ? 'Saving…' : 'Save limit'}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <AddEntryModal
        isOpen={modalType !== null}
        onClose={() => setModalType(null)}
        onSubmit={(data) => createEntryMutation.mutate({ ...data, date: selectedDateString })}
        type={modalType || 'food'}
        selectedDate={selectedDateString}
        weightKg={user?.weight_kg} />
      
      <EditEntryModal isOpen={editingEntry !== null} onClose={() => setEditingEntry(null)} entry={editingEntry} onSave={handleSaveEntry} />
      <EditFastingModal isOpen={editingFasting !== null} onClose={() => setEditingFasting(null)} session={editingFasting} onSave={handleSaveFasting} />
      <TimerModal
        isOpen={showTimerModal}
        onClose={() => setShowTimerModal(false)}
        timerSession={activeTimer}
        onStart={() => startTimerMutation.mutate()}
        onPause={() => pauseTimerMutation.mutate()}
        onResume={() => resumeTimerMutation.mutate()}
        onStop={() => stopTimerMutation.mutate()} />
      
    </div>);

}
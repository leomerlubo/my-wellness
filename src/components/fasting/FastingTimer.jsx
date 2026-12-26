import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FASTING_STAGES } from './FastingStages';

const DEFAULT_TIMEZONE_OFFSET = 8;

const getDateTimeInTimezone = (timezoneOffset = DEFAULT_TIMEZONE_OFFSET) => {
  const now = new Date();
  const utc = now.getTime() + (now.getTimezoneOffset() * 60000);
  const tzTime = new Date(utc + (parseFloat(timezoneOffset) * 60 * 60 * 1000));
  return tzTime;
};

export default function FastingTimer({ activeSession, onStart, onStop, timezoneOffset = DEFAULT_TIMEZONE_OFFSET }) {
  const [elapsed, setElapsed] = useState({ hours: 0, minutes: 0, seconds: 0, totalHours: 0 });
  const [showStartDialog, setShowStartDialog] = useState(false);
  const [showStopDialog, setShowStopDialog] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const timeInputRef = React.useRef(null);

  useEffect(() => {
    if (!activeSession) {
      setElapsed({ hours: 0, minutes: 0, seconds: 0, totalHours: 0 });
      return;
    }

    const calculateElapsed = () => {
      const start = new Date(activeSession.start_time);
      const now = new Date();
      const diff = now - start;
      
      const totalSeconds = Math.floor(diff / 1000);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      const totalHours = diff / (1000 * 60 * 60);
      
      setElapsed({ hours, minutes, seconds, totalHours });
    };

    calculateElapsed();
    const interval = setInterval(calculateElapsed, 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  const getCurrentStage = () => {
    const hours = elapsed.totalHours;
    for (let i = FASTING_STAGES.length - 1; i >= 0; i--) {
      if (hours >= FASTING_STAGES[i].hours) {
        return FASTING_STAGES[i];
      }
    }
    return null;
  };

  const getNextStage = () => {
    const hours = elapsed.totalHours;
    for (let i = 0; i < FASTING_STAGES.length; i++) {
      if (hours < FASTING_STAGES[i].hours) {
        return FASTING_STAGES[i];
      }
    }
    return null;
  };

  const currentStage = getCurrentStage();
  const nextStage = getNextStage();
  const progressToNext = nextStage 
    ? ((elapsed.totalHours - (currentStage?.hours || 0)) / (nextStage.hours - (currentStage?.hours || 0))) * 100
    : 100;

  const formatTime = (value) => String(value).padStart(2, '0');

  const handleOpenStartDialog = () => {
    const tzNow = getDateTimeInTimezone(timezoneOffset);
    setStartDate(tzNow.toISOString().split('T')[0]);
    setStartTime(tzNow.toTimeString().slice(0, 5));
    setShowStartDialog(true);
    setTimeout(() => {
      timeInputRef.current?.focus();
    }, 100);
  };

  const handleStartFasting = () => {
    const dateTimeString = `${startDate}T${startTime}:00`;
    const startDateTime = new Date(dateTimeString);
    onStart(startDateTime.toISOString());
    setShowStartDialog(false);
  };

  const handleOpenStopDialog = () => {
    const tzNow = getDateTimeInTimezone(timezoneOffset);
    setEndDate(tzNow.toISOString().split('T')[0]);
    setEndTime(tzNow.toTimeString().slice(0, 5));
    setShowStopDialog(true);
  };

  const handleStopFasting = () => {
    const endDateTime = new Date(`${endDate}T${endTime}:00`);
    onStop(endDateTime.toISOString());
    setShowStopDialog(false);
  };

  if (!activeSession) {
    return (
      <>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-8"
        >
          <h2 className="text-xl font-semibold text-slate-700 mb-2">Ready to Fast?</h2>
          <p className="text-slate-500 mb-6 max-w-xs mx-auto text-sm">
            Start your fasting timer to track your progress through different metabolic stages.
          </p>
          <Button
            onClick={handleOpenStartDialog}
            className="h-12 px-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium"
          >
            Start Fasting
          </Button>
        </motion.div>

        <Dialog open={showStartDialog} onOpenChange={setShowStartDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Start Fasting</DialogTitle>
              <DialogDescription>
                When did you start fasting? Default is the current time.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label htmlFor="start-time" className="text-slate-600">Time</Label>
                <Input
                  ref={timeInputRef}
                  id="start-time"
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="start-date" className="text-slate-600">Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowStartDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleStartFasting} className="bg-indigo-600 hover:bg-indigo-700">
                Start
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="text-center"
    >
      {currentStage && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full text-white mb-4"
        >
          <span className="font-medium">{currentStage.name}</span>
        </motion.div>
      )}

      <div className="relative w-56 h-56 mx-auto mb-6">
        <svg className="w-full h-full transform -rotate-90">
          <circle cx="112" cy="112" r="100" stroke="#e2e8f0" strokeWidth="12" fill="none" />
          <motion.circle
            cx="112"
            cy="112"
            r="100"
            stroke="url(#gradient)"
            strokeWidth="12"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={628}
            initial={{ strokeDashoffset: 628 }}
            animate={{ strokeDashoffset: 628 - (628 * Math.min(progressToNext, 100)) / 100 }}
            transition={{ duration: 0.5 }}
          />
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-slate-800">
            {formatTime(elapsed.hours)}:{formatTime(elapsed.minutes)}
          </span>
          <span className="text-lg text-slate-500">:{formatTime(elapsed.seconds)}</span>
        </div>
      </div>

      {nextStage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-slate-50 rounded-xl p-4 mb-6"
        >
          <div className="text-slate-600 mb-2">
            <span className="text-sm font-medium">Next: {nextStage.name}</span>
          </div>
          <div className="text-xs text-slate-500">
            {Math.max(0, Math.ceil(nextStage.hours - elapsed.totalHours))} hours to go
          </div>
          <div className="h-2 bg-slate-200 rounded-full mt-2 overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(progressToNext, 100)}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </motion.div>
      )}

      <Button
        onClick={handleOpenStopDialog}
        variant="outline"
        className="h-12 px-6 rounded-2xl border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
      >
        Stop Fasting
      </Button>

      <Dialog open={showStopDialog} onOpenChange={setShowStopDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>End Fasting Session</DialogTitle>
            <DialogDescription>
              You've been fasting for {elapsed.hours} hours and {elapsed.minutes} minutes. When did you end your fast?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-slate-600">End Time</Label>
              <Input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-slate-600">End Date</Label>
              <Input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStopDialog(false)}>
              Continue Fasting
            </Button>
            <Button onClick={handleStopFasting} className="bg-red-600 hover:bg-red-700">
              End Session
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
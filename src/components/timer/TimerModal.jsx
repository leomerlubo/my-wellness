import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Pause, Square } from 'lucide-react';
import { Button } from "@/components/ui/button";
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

export default function TimerModal({ isOpen, onClose, timerSession, onStart, onPause, onResume, onStop }) {
  const [elapsed, setElapsed] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [showStopConfirm, setShowStopConfirm] = useState(false);

  useEffect(() => {
    if (!timerSession) {
      setElapsed({ hours: 0, minutes: 0, seconds: 0 });
      return;
    }

    const calculateElapsed = () => {
      let totalSeconds = timerSession.accumulated_seconds || 0;
      
      if (timerSession.status === 'running' && timerSession.start_time) {
        const start = new Date(timerSession.start_time);
        const now = new Date();
        totalSeconds += Math.floor((now - start) / 1000);
      }
      
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      
      setElapsed({ hours, minutes, seconds });
    };

    calculateElapsed();
    const interval = setInterval(calculateElapsed, 1000);
    return () => clearInterval(interval);
  }, [timerSession]);

  const formatTime = (value) => String(value).padStart(2, '0');

  const isActive = timerSession && timerSession.status !== 'stopped';
  const isRunning = timerSession?.status === 'running';
  const isPaused = timerSession?.status === 'paused';

  const handleStop = () => {
    setShowStopConfirm(true);
  };

  const confirmStop = () => {
    onStop();
    setShowStopConfirm(false);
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
            className="fixed inset-x-4 top-1/2 -translate-y-1/2 z-50 mx-auto max-w-sm"
            initial={{ opacity: 0, scale: 0.95, y: "-45%" }}
            animate={{ opacity: 1, scale: 1, y: "-50%" }}
            exit={{ opacity: 0, scale: 0.95, y: "-45%" }}
            transition={{ duration: 0.2 }}
          >
            <div className="bg-white rounded-3xl shadow-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-slate-800">Timer</h2>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-slate-100 rounded-full transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* Timer Display */}
              <div className="text-center mb-8">
                <div className="text-6xl font-bold text-slate-800 font-mono">
                  {formatTime(elapsed.hours)}:{formatTime(elapsed.minutes)}:{formatTime(elapsed.seconds)}
                </div>
                {isActive && (
                  <p className="text-sm text-slate-500 mt-2">
                    {isRunning ? 'Running' : 'Paused'}
                  </p>
                )}
              </div>

              {/* Controls */}
              <div className="flex justify-center gap-4">
                {!isActive ? (
                  <Button
                    onClick={onStart}
                    className="h-14 px-8 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium gap-2"
                  >
                    <Play className="w-5 h-5" />
                    Start
                  </Button>
                ) : (
                  <>
                    {isRunning ? (
                      <Button
                        onClick={onPause}
                        variant="outline"
                        className="h-14 px-6 rounded-2xl border-amber-200 text-amber-600 hover:bg-amber-50 hover:border-amber-300 gap-2"
                      >
                        <Pause className="w-5 h-5" />
                        Pause
                      </Button>
                    ) : (
                      <Button
                        onClick={onResume}
                        className="h-14 px-6 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium gap-2"
                      >
                        <Play className="w-5 h-5" />
                        Resume
                      </Button>
                    )}
                    <Button
                      onClick={handleStop}
                      variant="outline"
                      className="h-14 px-6 rounded-2xl border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300 gap-2"
                    >
                      <Square className="w-5 h-5" />
                      Stop
                    </Button>
                  </>
                )}
              </div>
            </div>
          </motion.div>

          <AlertDialog open={showStopConfirm} onOpenChange={setShowStopConfirm}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Stop Timer?</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to stop the timer at {formatTime(elapsed.hours)}:{formatTime(elapsed.minutes)}:{formatTime(elapsed.seconds)}? This will end the current session.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={confirmStop} className="bg-red-600 hover:bg-red-700">
                  Stop Timer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </AnimatePresence>
  );
}
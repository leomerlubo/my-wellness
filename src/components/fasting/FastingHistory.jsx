import React from 'react';
import { motion } from 'framer-motion';
import { Clock, Calendar, Trophy, Trash2, Pencil } from 'lucide-react';
import { format } from 'date-fns';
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function FastingHistory({ sessions, onDelete, onEdit }) {
  const completedSessions = sessions.filter(s => s.status === 'completed');
  
  if (completedSessions.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
        <p className="text-sm">No completed fasting sessions yet</p>
      </div>
    );
  }

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours === 0) return `${mins}m`;
    if (mins === 0) return `${hours}h`;
    return `${hours}h ${mins}m`;
  };

  const longestFast = Math.max(...completedSessions.map(s => s.duration_minutes || 0));
  const totalFastingTime = completedSessions.reduce((sum, s) => sum + (s.duration_minutes || 0), 0);

  return (
    <div className="space-y-4">
      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-purple-50 rounded-xl p-4 text-center">
          <Trophy className="w-5 h-5 text-purple-600 mx-auto mb-2" />
          <p className="text-lg font-semibold text-purple-700">{formatDuration(longestFast)}</p>
          <p className="text-xs text-purple-500">Longest Fast</p>
        </div>
        <div className="bg-indigo-50 rounded-xl p-4 text-center">
          <Clock className="w-5 h-5 text-indigo-600 mx-auto mb-2" />
          <p className="text-lg font-semibold text-indigo-700">{formatDuration(totalFastingTime)}</p>
          <p className="text-xs text-indigo-500">Total Fasting</p>
        </div>
      </div>

      <h3 className="text-sm font-medium text-slate-500 uppercase tracking-wide">
        Recent Sessions
      </h3>
      
      <div className="space-y-2">
        {completedSessions.slice(0, 10).map((session, index) => (
          <motion.div
            key={session.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="bg-white rounded-xl p-4 border border-slate-100 flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-100 to-purple-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <p className="font-medium text-slate-700">
                  {formatDuration(session.duration_minutes || 0)}
                </p>
                <div className="flex items-center gap-1 text-xs text-slate-400">
                  <Calendar className="w-3 h-3" />
                  {format(new Date(session.start_time), 'MMM d, yyyy h:mm a')}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {session.duration_minutes >= 24 * 60 && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                  24h+ 🎉
                </span>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(session)}
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-100"
              >
                <Pencil className="w-4 h-4 text-slate-500" />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Fasting Session?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete this {formatDuration(session.duration_minutes || 0)} fasting session from {format(new Date(session.start_time), 'MMM d, yyyy')}? This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="h-16 text-lg">Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onDelete(session.id)}
                      className="bg-red-600 hover:bg-red-700 h-16 text-lg"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
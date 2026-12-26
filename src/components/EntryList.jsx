import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Utensils, Dumbbell, Trash2, Pencil } from 'lucide-react';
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

export default function EntryList({ entries, onDelete, onEdit }) {
  if (!entries || entries.length === 0) {
    return (
      <div className="text-center py-8 text-slate-400">
        <p className="text-sm">No entries yet today</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <AnimatePresence>
        {entries.map((entry, index) => (
          <motion.div
            key={entry.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ delay: index * 0.05 }}
            className="flex items-center justify-between p-3 bg-slate-50 rounded-xl group"
          >
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${
                entry.type === 'food' ? 'bg-indigo-100' : 'bg-emerald-100'
              }`}>
                {entry.type === 'food' ? (
                  <Utensils className="w-4 h-4 text-indigo-600" />
                ) : (
                  <Dumbbell className="w-4 h-4 text-emerald-600" />
                )}
              </div>
              <span className="text-slate-700 font-medium">{entry.name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className={`font-semibold ${
                entry.type === 'food' ? 'text-indigo-600' : 'text-emerald-600'
              }`}>
                {entry.type === 'food' ? '+' : '-'}{entry.calories}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(entry)}
                className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-slate-200"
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
                    <AlertDialogTitle>Delete Entry?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete "{entry.name}" ({entry.calories} cal)? This cannot be undone.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="h-16 text-lg">Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => onDelete(entry.id)}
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
      </AnimatePresence>
    </div>
  );
}
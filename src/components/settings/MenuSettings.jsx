import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wellness } from '@/api/wellnessClient';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Utensils } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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

export default function MenuSettings() {
  const queryClient = useQueryClient();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({ name: '', default_calories: '' });

  const { data: menus = [], isLoading } = useQuery({
    queryKey: ['savedMenus'],
    queryFn: () => wellness.entities.SavedMenu.list(),
  });

  const sortedMenus = [...menus].sort((a, b) => a.name.localeCompare(b.name));

  const createMutation = useMutation({
    mutationFn: (data) => wellness.entities.SavedMenu.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedMenus'] });
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => wellness.entities.SavedMenu.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedMenus'] });
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => wellness.entities.SavedMenu.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['savedMenus'] });
    },
  });

  const resetForm = () => {
    setFormData({ name: '', default_calories: '' });
    setIsAdding(false);
    setEditingId(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.default_calories) return;

    const data = {
      name: formData.name,
      default_calories: parseInt(formData.default_calories),
    };

    if (editingId) {
      updateMutation.mutate({ id: editingId, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const startEdit = (menu) => {
    setEditingId(menu.id);
    setFormData({ name: menu.name, default_calories: menu.default_calories.toString() });
    setIsAdding(true);
  };

  return (
    <div className="space-y-4">
      {!isAdding && (
        <Button
          size="sm"
          variant="outline"
          onClick={() => setIsAdding(true)}
          className="gap-1 w-full"
        >
          <Plus className="w-4 h-4" />
          Add New Dish
        </Button>
      )}

      <AnimatePresence>
        {isAdding && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            onSubmit={handleSubmit}
            className="bg-slate-50 rounded-xl p-4 space-y-3"
          >
            <div>
              <Label className="text-slate-600 text-xs">Dish Name</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g., Chicken Salad"
                className="mt-1 h-10"
              />
            </div>
            <div>
              <Label className="text-slate-600 text-xs">Default Calories</Label>
              <Input
                type="number"
                value={formData.default_calories}
                onChange={(e) => setFormData({ ...formData, default_calories: e.target.value })}
                placeholder="e.g., 350"
                className="mt-1 h-10"
              />
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={resetForm}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700"
                disabled={createMutation.isPending || updateMutation.isPending}
              >
                {editingId ? 'Update' : 'Save'}
              </Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {isLoading ? (
        <div className="text-center py-4 text-slate-400 text-sm">Loading...</div>
      ) : sortedMenus.length === 0 ? (
        <div className="text-center py-6 text-slate-400">
          <Utensils className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">No saved menus yet</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-60 overflow-y-auto">
          {sortedMenus.map((menu) => (
            <div
              key={menu.id}
              className="flex items-center justify-between p-3 bg-slate-50 rounded-xl group"
            >
              <div>
                <p className="font-medium text-slate-700 text-sm">{menu.name}</p>
                <p className="text-xs text-slate-500">{menu.default_calories} cal</p>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 hover:bg-slate-200"
                  onClick={() => startEdit(menu)}
                >
                  <Pencil className="w-3.5 h-3.5 text-slate-500" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-red-500" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Menu Item?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Delete "{menu.name}"? This won't affect previous logs.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => deleteMutation.mutate(menu.id)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { wellness } from '@/api/wellnessClient';
import { motion } from 'framer-motion';
import { ArrowLeft, Settings as SettingsIcon } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ProfileSettings from '@/components/settings/ProfileSettings';

export default function Settings() {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTab = searchParams.get('tab') || 'calories';

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => wellness.auth.me(),
  });

  const updateUserMutation = useMutation({
    mutationFn: (data) => wellness.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      navigate(createPageUrl(`Home?tab=${returnTab}`));
    },
  });

  const handleSave = (data) => {
    updateUserMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="max-w-md mx-auto px-6 py-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <Link to={createPageUrl('Home')}>
            <Button variant="outline" size="icon" className="rounded-full">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <SettingsIcon className="w-6 h-6 text-indigo-600" />
              Settings
            </h1>
            <p className="text-sm text-slate-500">Manage your profile and preferences</p>
          </div>
        </motion.div>



        {/* Settings Form */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100"
        >
          {userLoading ? (
            <div className="text-center py-12 text-slate-400">
              <div className="animate-pulse">Loading...</div>
            </div>
          ) : (
            <ProfileSettings
              profile={user}
              onSave={handleSave}
              isLoading={updateUserMutation.isPending}
            />
          )}
        </motion.div>
      </div>
    </div>
  );
}
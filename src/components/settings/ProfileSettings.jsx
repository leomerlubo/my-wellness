import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { User, Target, Clock, Utensils, Hash, Palette, ChevronRight } from 'lucide-react';
import MenuSettings from './MenuSettings';
import HashtagSettings from './HashtagSettings';

const TIMEZONE_OPTIONS = [
  { value: '-12', label: 'GMT-12' },
  { value: '-11', label: 'GMT-11' },
  { value: '-10', label: 'GMT-10 (Hawaii)' },
  { value: '-9', label: 'GMT-9 (Alaska)' },
  { value: '-8', label: 'GMT-8 (Pacific)' },
  { value: '-7', label: 'GMT-7 (Mountain)' },
  { value: '-6', label: 'GMT-6 (Central)' },
  { value: '-5', label: 'GMT-5 (Eastern)' },
  { value: '-4', label: 'GMT-4 (Atlantic)' },
  { value: '-3', label: 'GMT-3' },
  { value: '-2', label: 'GMT-2' },
  { value: '-1', label: 'GMT-1' },
  { value: '0', label: 'GMT+0 (London)' },
  { value: '1', label: 'GMT+1 (Paris)' },
  { value: '2', label: 'GMT+2' },
  { value: '3', label: 'GMT+3 (Moscow)' },
  { value: '4', label: 'GMT+4' },
  { value: '5', label: 'GMT+5' },
  { value: '5.5', label: 'GMT+5:30 (India)' },
  { value: '6', label: 'GMT+6' },
  { value: '7', label: 'GMT+7' },
  { value: '8', label: 'GMT+8 (Philippines/Singapore)' },
  { value: '9', label: 'GMT+9 (Japan/Korea)' },
  { value: '10', label: 'GMT+10 (Sydney)' },
  { value: '11', label: 'GMT+11' },
  { value: '12', label: 'GMT+12 (Auckland)' },
];

const DEFAULT_COLORS = {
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

const AUTO_HASHTAGS = [
  "#ProtectYourPeace", "#SelfLoveJourney", "#MindfulEating", "#HealthyHabits",
  "#NourishYourself", "#WellnessWarrior", "#BodyPositive", "#SelfCareFirst",
  "#HealthyMindset", "#LoveYourself", "#MindBodySoul", "#WellnessJourney",
  "#HealthyChoices", "#SelfLoveClub", "#NutritionMatters", "#BalancedLife",
  "#WellnessVibes", "#HealthyLiving", "#SelfCareDay", "#MindfulLiving",
  "#PositiveVibes", "#HealthFirst", "#LoveYourBody", "#WellnessGoals",
  "#SelfLoveDaily", "#HealthyLifestyle", "#MindfulMoments", "#NourishToFlourish",
  "#WellnessWednesday", "#SelfCareSunday", "#HealthyAndHappy"
];

export default function ProfileSettings({ profile, onSave, isLoading }) {
  const [formData, setFormData] = useState({
    name: '',
    height_cm: '',
    weight_kg: '',
    birth_date: '',
    gender: 'female',
    activity_level: 'sedentary',
    calorie_limit_type: 'suggested',
    manual_calorie_limit: '',
    timezone_offset: '8',
    custom_colors: DEFAULT_COLORS,
    hashtag_mode: 'auto',
    custom_hashtag: ''
  });
  
  const [calculatedBMR, setCalculatedBMR] = useState(null);
  const [suggestedCalories, setSuggestedCalories] = useState(null);
  
  // Dialog states
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [calorieDialogOpen, setCalorieDialogOpen] = useState(false);
  const [timezoneDialogOpen, setTimezoneDialogOpen] = useState(false);
  const [menuDialogOpen, setMenuDialogOpen] = useState(false);
  const [hashtagDialogOpen, setHashtagDialogOpen] = useState(false);
  const [colorDialogOpen, setColorDialogOpen] = useState(false);
  const [tempColors, setTempColors] = useState(DEFAULT_COLORS);

  useEffect(() => {
    if (profile) {
      setFormData({
        name: profile.name || '',
        height_cm: profile.height_cm || '',
        weight_kg: profile.weight_kg || '',
        birth_date: profile.birth_date || '',
        gender: profile.gender || 'female',
        activity_level: profile.activity_level || 'sedentary',
        calorie_limit_type: profile.calorie_limit_type || 'suggested',
        manual_calorie_limit: profile.manual_calorie_limit || '',
        timezone_offset: profile.timezone_offset ?? '8',
        custom_colors: profile.custom_colors || DEFAULT_COLORS,
        hashtag_mode: profile.hashtag_mode || 'auto',
        custom_hashtag: profile.custom_hashtag || ''
      });
    }
  }, [profile]);

  const calculateBMR = () => {
    const { height_cm, weight_kg, birth_date, gender } = formData;
    if (!height_cm || !weight_kg || !birth_date) return null;
    
    const today = new Date();
    const birthDate = new Date(birth_date);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    let bmr;
    if (gender === 'male') {
      bmr = (10 * parseFloat(weight_kg)) + (6.25 * parseFloat(height_cm)) - (5 * age) + 5;
    } else {
      bmr = (10 * parseFloat(weight_kg)) + (6.25 * parseFloat(height_cm)) - (5 * age) - 161;
    }
    return Math.round(bmr);
  };

  const calculateTDEE = (bmr) => {
    const activityMultipliers = {
      sedentary: 1.2, light: 1.375, moderate: 1.55, active: 1.725, very_active: 1.9
    };
    return Math.round(bmr * (activityMultipliers[formData.activity_level] || 1.2));
  };

  useEffect(() => {
    const bmr = calculateBMR();
    setCalculatedBMR(bmr);
    if (bmr) {
      setSuggestedCalories(calculateTDEE(bmr));
    } else {
      setSuggestedCalories(null);
    }
  }, [formData.height_cm, formData.weight_kg, formData.birth_date, formData.gender, formData.activity_level]);

  const handleSave = () => {
    const finalCalorieLimit = formData.calorie_limit_type === 'manual' 
      ? parseInt(formData.manual_calorie_limit) 
      : suggestedCalories;
    
    onSave({
      ...formData,
      height_cm: parseFloat(formData.height_cm) || null,
      weight_kg: parseFloat(formData.weight_kg) || null,
      calorie_limit: finalCalorieLimit || 1800,
      bmr: calculatedBMR
    });
  };

  const getAge = () => {
    if (!formData.birth_date) return null;
    const today = new Date();
    const birthDate = new Date(formData.birth_date);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const getCurrentHashtag = () => {
    if (formData.hashtag_mode === 'manual' && formData.custom_hashtag) {
      return formData.custom_hashtag.startsWith('#') ? formData.custom_hashtag : `#${formData.custom_hashtag}`;
    }
    const dayOfMonth = new Date().getDate();
    return AUTO_HASHTAGS[(dayOfMonth - 1) % AUTO_HASHTAGS.length];
  };

  const getTimezoneLabel = () => {
    const tz = TIMEZONE_OPTIONS.find(t => t.value === formData.timezone_offset);
    return tz?.label || 'Not set';
  };

  const SettingsRow = ({ icon: Icon, label, value, onClick }) => (
    <button
      onClick={onClick}
      className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors rounded-xl"
    >
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center">
          <Icon className="w-4 h-4 text-slate-600" />
        </div>
        <span className="font-medium text-slate-700">{label}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-slate-500 max-w-[120px] truncate">{value}</span>
        <ChevronRight className="w-4 h-4 text-slate-400" />
      </div>
    </button>
  );

  return (
    <div className="space-y-2">
      {/* Settings List */}
      <div className="divide-y divide-slate-100">
        <SettingsRow
          icon={User}
          label="Profile"
          value={formData.name || 'Not set'}
          onClick={() => setProfileDialogOpen(true)}
        />
        <SettingsRow
          icon={Target}
          label="Calorie Goal"
          value={`${formData.calorie_limit_type === 'manual' ? formData.manual_calorie_limit : suggestedCalories || '—'} kcal`}
          onClick={() => setCalorieDialogOpen(true)}
        />
        <SettingsRow
          icon={Clock}
          label="Timezone"
          value={getTimezoneLabel()}
          onClick={() => setTimezoneDialogOpen(true)}
        />
        <SettingsRow
          icon={Utensils}
          label="Saved Menus"
          value="Manage"
          onClick={() => setMenuDialogOpen(true)}
        />
        <SettingsRow
          icon={Hash}
          label="Hashtag"
          value={getCurrentHashtag()}
          onClick={() => setHashtagDialogOpen(true)}
        />
        <SettingsRow
          icon={Palette}
          label="Colors"
          value={
            <div className="flex gap-1">
              {['primary', 'secondary', 'buttonFood'].map((key) => (
                <div
                  key={key}
                  className="w-4 h-4 rounded-full border border-slate-200"
                  style={{ backgroundColor: formData.custom_colors?.[key] || DEFAULT_COLORS[key] }}
                />
              ))}
            </div>
          }
          onClick={() => {
            setTempColors(formData.custom_colors || DEFAULT_COLORS);
            setColorDialogOpen(true);
          }}
        />
      </div>

      {/* Save Button */}
      <div className="pt-4">
        <Button
          onClick={handleSave}
          disabled={isLoading}
          className="w-full h-12 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
        >
          {isLoading ? 'Saving...' : 'Save Settings'}
        </Button>
      </div>

      {/* Profile Dialog */}
      <Dialog open={profileDialogOpen} onOpenChange={setProfileDialogOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto [&>button]:hidden">
          <DialogHeader>
            <DialogTitle>Profile</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="text-slate-600">Name</Label>
              <Input
                placeholder="Enter your name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-slate-600">Height (cm)</Label>
                <Input
                  type="number"
                  placeholder="165"
                  value={formData.height_cm}
                  onChange={(e) => setFormData({ ...formData, height_cm: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label className="text-slate-600">Weight (kg)</Label>
                <Input
                  type="number"
                  placeholder="60"
                  value={formData.weight_kg}
                  onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label className="text-slate-600">Date of Birth</Label>
              <Input
                type="date"
                value={formData.birth_date}
                onChange={(e) => setFormData({ ...formData, birth_date: e.target.value })}
                className="mt-1"
              />
              {getAge() && <p className="text-xs text-slate-500 mt-1">Age: {getAge()} years old</p>}
            </div>
            <div>
              <Label className="text-slate-600">Gender</Label>
              <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="male">Male</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-slate-600">Activity Level</Label>
              <Select value={formData.activity_level} onValueChange={(value) => setFormData({ ...formData, activity_level: value })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sedentary">Sedentary</SelectItem>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="very_active">Very Active</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {calculatedBMR && (
              <div className="bg-indigo-50 rounded-xl p-3 text-center">
                <p className="text-sm text-indigo-700">BMR: <span className="font-bold">{calculatedBMR}</span> | TDEE: <span className="font-bold">{suggestedCalories}</span> kcal/day</p>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button onClick={() => setProfileDialogOpen(false)} className="w-full bg-indigo-600 hover:bg-indigo-700">Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Calorie Goal Dialog */}
      <Dialog open={calorieDialogOpen} onOpenChange={setCalorieDialogOpen}>
        <DialogContent className="max-w-md [&>button]:hidden">
          <DialogHeader>
            <DialogTitle>Calorie Goal</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-slate-500">Changes apply to today and future days. Previous days keep their own limit. A new day begins at midnight Manila time.</p>
          <RadioGroup
            value={formData.calorie_limit_type}
            onValueChange={(value) => setFormData({ ...formData, calorie_limit_type: value })}
            className="space-y-3 py-4"
          >
            <div className={`p-4 rounded-xl border ${formData.calorie_limit_type === 'suggested' ? 'bg-green-50 border-green-200' : 'border-slate-200'}`}>
              <div className="flex items-center space-x-3">
                <RadioGroupItem value="suggested" id="suggested" />
                <Label htmlFor="suggested" className="cursor-pointer">
                  <span className="font-medium">Use Suggested</span>
                  {suggestedCalories && <span className="ml-2 text-green-600 font-semibold">{suggestedCalories} kcal</span>}
                </Label>
              </div>
            </div>
            <div className={`p-4 rounded-xl border ${formData.calorie_limit_type === 'manual' ? 'bg-blue-50 border-blue-200' : 'border-slate-200'}`}>
              <div className="flex items-center space-x-3">
                <RadioGroupItem value="manual" id="manual" />
                <Label htmlFor="manual" className="cursor-pointer font-medium">Set Custom</Label>
              </div>
              {formData.calorie_limit_type === 'manual' && (
                <Input
                  type="number"
                  placeholder="e.g., 1500"
                  value={formData.manual_calorie_limit}
                  onChange={(e) => setFormData({ ...formData, manual_calorie_limit: e.target.value })}
                  className="mt-3 max-w-[150px]"
                />
              )}
            </div>
          </RadioGroup>
          <DialogFooter>
            <Button onClick={() => setCalorieDialogOpen(false)} className="w-full bg-indigo-600 hover:bg-indigo-700">Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Timezone Dialog */}
      <Dialog open={timezoneDialogOpen} onOpenChange={setTimezoneDialogOpen}>
        <DialogContent className="max-w-md [&>button]:hidden">
          <DialogHeader>
            <DialogTitle>Timezone</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <Select value={formData.timezone_offset} onValueChange={(value) => setFormData({ ...formData, timezone_offset: value })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {TIMEZONE_OPTIONS.map((tz) => (
                  <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-slate-500 mt-2">Used for daily calorie reset at midnight</p>
          </div>
          <DialogFooter>
            <Button onClick={() => setTimezoneDialogOpen(false)} className="w-full bg-indigo-600 hover:bg-indigo-700">Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Menu Dialog */}
      <Dialog open={menuDialogOpen} onOpenChange={setMenuDialogOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto [&>button]:hidden">
          <DialogHeader>
            <DialogTitle>Saved Menus</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <MenuSettings />
          </div>
          <DialogFooter>
            <Button onClick={() => setMenuDialogOpen(false)} className="w-full bg-indigo-600 hover:bg-indigo-700">Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Hashtag Dialog */}
      <Dialog open={hashtagDialogOpen} onOpenChange={setHashtagDialogOpen}>
        <DialogContent className="max-w-md [&>button]:hidden">
          <DialogHeader>
            <DialogTitle>App Hashtag</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <HashtagSettings
              hashtag_mode={formData.hashtag_mode}
              custom_hashtag={formData.custom_hashtag}
              onChange={(data) => setFormData({ ...formData, ...data })}
            />
          </div>
          <DialogFooter>
            <Button onClick={() => setHashtagDialogOpen(false)} className="w-full bg-indigo-600 hover:bg-indigo-700">Done</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Colors Dialog */}
      <Dialog open={colorDialogOpen} onOpenChange={setColorDialogOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto [&>button]:hidden">
          <DialogHeader>
            <DialogTitle>Display Colors</DialogTitle>
            <p className="text-sm text-slate-500">The calorie ring and remaining balance use automatic colors.</p>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-3 py-4">
            {[
              { key: 'background', label: 'Background' },
              { key: 'primary', label: 'Primary' },
              { key: 'secondary', label: 'Secondary' },
              { key: 'tabBackground', label: 'Tab Background' },
              { key: 'textPrimary', label: 'Text Primary' },
              { key: 'textSecondary', label: 'Text Secondary' },
              { key: 'buttonFood', label: 'Food Button' },
              { key: 'buttonActivity', label: 'Activity Button' },
            ].map(({ key, label }) => (
              <div key={key}>
                <Label className="text-slate-600 text-xs">{label}</Label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="color"
                    value={tempColors?.[key] || DEFAULT_COLORS[key]}
                    onChange={(e) => setTempColors({ ...tempColors, [key]: e.target.value })}
                    className="w-8 h-8 rounded cursor-pointer border border-slate-200"
                  />
                  <Input
                    value={tempColors?.[key] || DEFAULT_COLORS[key]}
                    onChange={(e) => setTempColors({ ...tempColors, [key]: e.target.value })}
                    className="flex-1 text-xs h-8"
                  />
                </div>
              </div>
            ))}
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <Button variant="outline" size="sm" onClick={() => setTempColors(DEFAULT_COLORS)} className="w-full sm:w-auto">
              Reset to Default
            </Button>
            <div className="flex gap-2 w-full sm:w-auto">
              <Button variant="outline" size="sm" onClick={() => setColorDialogOpen(false)} className="flex-1">Cancel</Button>
              <Button size="sm" onClick={() => { setFormData({ ...formData, custom_colors: tempColors }); setColorDialogOpen(false); }} className="flex-1 bg-indigo-600 hover:bg-indigo-700">OK</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
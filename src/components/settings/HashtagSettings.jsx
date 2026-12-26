import React, { useState, useEffect } from 'react';
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const AUTO_HASHTAGS = [
  "#ProtectYourPeace",
  "#SelfLoveJourney",
  "#MindfulEating",
  "#HealthyHabits",
  "#NourishYourself",
  "#WellnessWarrior",
  "#BodyPositive",
  "#SelfCareFirst",
  "#HealthyMindset",
  "#LoveYourself",
  "#MindBodySoul",
  "#WellnessJourney",
  "#HealthyChoices",
  "#SelfLoveClub",
  "#NutritionMatters",
  "#BalancedLife",
  "#WellnessVibes",
  "#HealthyLiving",
  "#SelfCareDay",
  "#MindfulLiving",
  "#PositiveVibes",
  "#HealthFirst",
  "#LoveYourBody",
  "#WellnessGoals",
  "#SelfLoveDaily",
  "#HealthyLifestyle",
  "#MindfulMoments",
  "#NourishToFlourish",
  "#WellnessWednesday",
  "#SelfCareSunday",
  "#HealthyAndHappy"
];

export default function HashtagSettings({ hashtag_mode, custom_hashtag, onChange }) {
  const [mode, setMode] = useState(hashtag_mode || 'auto');
  const [customValue, setCustomValue] = useState(custom_hashtag || '');

  useEffect(() => {
    setMode(hashtag_mode || 'auto');
    setCustomValue(custom_hashtag || '');
  }, [hashtag_mode, custom_hashtag]);

  const handleModeChange = (newMode) => {
    setMode(newMode);
    onChange({ hashtag_mode: newMode, custom_hashtag: customValue });
  };

  const handleCustomChange = (value) => {
    setCustomValue(value);
    onChange({ hashtag_mode: mode, custom_hashtag: value });
  };

  const getTodayHashtag = () => {
    const dayOfMonth = new Date().getDate();
    return AUTO_HASHTAGS[(dayOfMonth - 1) % AUTO_HASHTAGS.length];
  };

  return (
    <div className="space-y-4">
      <RadioGroup value={mode} onValueChange={handleModeChange} className="space-y-3">
        <div className={`p-4 rounded-xl border transition-all ${
          mode === 'auto' ? 'bg-indigo-50 border-indigo-200' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center space-x-3">
            <RadioGroupItem value="auto" id="auto" />
            <Label htmlFor="auto" className="flex-1 cursor-pointer">
              <span className="font-medium text-slate-700">Auto (Daily)</span>
              <p className="text-xs text-slate-500 mt-1">Changes daily, repeats monthly</p>
            </Label>
          </div>
          {mode === 'auto' && (
            <div className="mt-3 pl-7">
              <p className="text-sm text-indigo-600 font-medium">
                Today: {getTodayHashtag()}
              </p>
            </div>
          )}
        </div>

        <div className={`p-4 rounded-xl border transition-all ${
          mode === 'manual' ? 'bg-purple-50 border-purple-200' : 'bg-white border-slate-200'
        }`}>
          <div className="flex items-center space-x-3">
            <RadioGroupItem value="manual" id="manual" />
            <Label htmlFor="manual" className="flex-1 cursor-pointer">
              <span className="font-medium text-slate-700">Manual</span>
              <p className="text-xs text-slate-500 mt-1">Set your own hashtag</p>
            </Label>
          </div>
          {mode === 'manual' && (
            <div className="mt-3 pl-7">
              <Input
                value={customValue}
                onChange={(e) => handleCustomChange(e.target.value)}
                placeholder="#YourHashtag"
                className="max-w-[200px]"
              />
            </div>
          )}
        </div>
      </RadioGroup>
    </div>
  );
}

export { AUTO_HASHTAGS };
// Representative values from the 2024 Adult Compendium of Physical Activities.
// https://pacompendium.com/ — standard MET estimates, not individual measurements.
export const DEFAULT_ACTIVITIES = [
  { name: 'Walking (slow pace)', speed_kmh: '3–4', met: 2.8 },
  { name: 'Walking (normal pace)', speed_kmh: '4–5', met: 3.8 },
  { name: 'Walking (brisk)', speed_kmh: '5.5–6.5', met: 4.8 },
  { name: 'Jogging (light)', speed_kmh: '6–8', met: 7.5 },
  { name: 'Running (moderate)', speed_kmh: '8–10', met: 9 },
  { name: 'Running (fast)', speed_kmh: '10–12', met: 10.5 },
  { name: 'Biking (relaxed)', speed_kmh: '8–10', description: 'Flat ground, easy pedaling', met: 3.5 },
  { name: 'Biking (steady)', description: 'Flat ground, continuous comfortable pedaling', met: 4.3 },
  { name: 'Biking (brisk)', description: 'Flat ground, stronger sustained pedaling', met: 5.8 },
  { name: 'Swimming (leisure)', met: 6 },
  { name: 'Swimming (laps)', description: 'Continuous moderate laps', met: 8 },
  { name: 'Hiking', speed_kmh: '3–5', met: 5.3 },
  { name: 'Yoga', met: 2.3 },
  { name: 'Weight Training', description: 'General resistance training', met: 3.5 },
  { name: 'Dancing', description: 'General dancing', met: 3.8 },
  { name: 'Jump Rope', met: 11 },
  { name: 'Daily Chores', description: 'Light household tasks', met: 2.8 },
  { name: 'Gardening', description: 'Moderate effort', met: 3.8 },
];

// Default activities use net (active) expenditure, excluding the resting MET.
// Custom saved presets retain their original user-entered hourly rate.
export function hourlyActivityCalories(activity, weightKg) {
  if (!activity) return null;
  if (activity.met != null) {
    const weight = Number(weightKg);
    const met = Number(activity.met);
    if (!Number.isFinite(weight) || weight <= 0 || !Number.isFinite(met) || met < 1) return null;
    return (met - 1) * weight;
  }
  const rate = Number(activity.calories_per_hour);
  return activity.calories_per_hour != null && Number.isFinite(rate) && rate >= 0 ? rate : null;
}

export function estimateActivityCalories(activity, weightKg, hours, minutes) {
  const rate = hourlyActivityCalories(activity, weightKg);
  const duration = Number(hours || 0) + Number(minutes || 0) / 60;
  if (rate === null || !Number.isFinite(duration) || duration < 0) return null;
  return Math.round(rate * duration);
}

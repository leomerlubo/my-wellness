export const DEFAULT_CALORIE_LIMIT = 1800;

// A day-specific override wins. Otherwise use the most recent effective goal
// on or before the queried date, or the pre-history baseline.
export function getDailyCalorieLimit(profile, date) {
  const override = Number(profile?.calorie_limit_overrides?.[date]);
  if (Number.isFinite(override) && override > 0) return override;
  const history = profile?.calorie_limit_history || {};
  const key = Object.keys(history).filter(day => day <= date).sort().pop();
  if (key) {
    const value = Number(history[key]);
    if (Number.isFinite(value) && value > 0) return value;
  }
  const baseline = Number(profile?.calorie_limit_baseline);
  if (Number.isFinite(baseline) && baseline > 0) return baseline;
  const current = Number(profile?.calorie_limit);
  return Number.isFinite(current) && current > 0 ? current : DEFAULT_CALORIE_LIMIT;
}

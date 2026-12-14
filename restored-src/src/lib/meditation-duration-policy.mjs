// Free meditation timer policy. No membership gate is allowed for duration.
// The 24-hour input safety bound is a single-session UI safeguard, not a paid tier limit.
export const MEDITATION_DURATION_PRESETS = Object.freeze([1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90, 120]);
export function normalizeMeditationMinutes(value) {
  if (value === null || value === undefined || value === '') return null;
  const minutes = Number(value);
  return Number.isSafeInteger(minutes) && minutes >= 1 && minutes <= 1440 ? minutes : null;
}
export function isFreeMeditationDuration(value) {
  return normalizeMeditationMinutes(value) !== null;
}

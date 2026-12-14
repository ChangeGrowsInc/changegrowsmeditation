const SITE_ZONE = "America/Chicago";

export const dateKeyInSiteZone = (date) => new Intl.DateTimeFormat("en-CA", { timeZone: SITE_ZONE }).format(date instanceof Date ? date : new Date(date));

const keyOf = (date) => dateKeyInSiteZone(date);

// The same day boundary the daily practice uses, so a streak is one practice per morning.
export const todayInSiteZone = () => keyOf(new Date());

export const shiftDay = (key, days) => {
  const date = new Date(`${key}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};

// Counts back from today, or from yesterday when today is not done yet, so a
// streak only breaks once a whole morning has been missed.
export const streakLength = (dates, today) => {
  const done = new Set(dates ?? []);
  let cursor = done.has(today) ? today : shiftDay(today, -1);
  let length = 0;
  while (done.has(cursor)) {
    length += 1;
    cursor = shiftDay(cursor, -1);
  }
  return length;
};
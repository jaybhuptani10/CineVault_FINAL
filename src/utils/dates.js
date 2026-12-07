// Helpers for TMDB dates (YYYY-MM-DD), treated as local calendar dates.

export const ymd = (d) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

export const addDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return ymd(d);
};

export const parseDate = (s) => (s ? new Date(`${s}T00:00:00`) : null);

/** "16 Dec" this year, "16 Dec 2027" otherwise. */
export const fmtDate = (s) => {
  const d = parseDate(s);
  if (!d) return null;
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
  });
};

/** Whole days from today until the date (negative if in the past). */
export const daysUntil = (s) => {
  const d = parseDate(s);
  if (!d) return null;
  return Math.round((d - parseDate(ymd(new Date()))) / 86400000);
};

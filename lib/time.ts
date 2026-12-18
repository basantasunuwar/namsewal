import type { Hours } from "@/data/branches";

/** Nepal is UTC+5:45 all year (no DST). */
const NPT_OFFSET_MIN = 5 * 60 + 45;

export function nepalNow(now = new Date()) {
  const utcMin = now.getUTCHours() * 60 + now.getUTCMinutes();
  const min = (utcMin + NPT_OFFSET_MIN) % (24 * 60);
  return { hours: Math.floor(min / 60), minutes: min % 60, totalMinutes: min };
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

export function isOpenNow(hours: Hours, now = new Date()) {
  const t = nepalNow(now).totalMinutes;
  const open = toMin(hours.open);
  const close = toMin(hours.close);
  return close > open ? t >= open && t < close : t >= open || t < close;
}

export const isMidnightNepal = (now = new Date()) => {
  const h = nepalNow(now).hours;
  return h >= 22 || h < 5;
};

/** "YYYY-MM-DD" for today + n days in Nepal time. */
export function nepalDate(plusDays = 0, now = new Date()) {
  const d = new Date(
    now.getTime() + (NPT_OFFSET_MIN + plusDays * 1440) * 60_000,
  );
  return d.toISOString().slice(0, 10);
}

/** "15:00" → "3 pm", "09:30" → "9:30 am". */
export const clockLabel = (s: string) => {
  const [hh, mm] = s.split(":").map(Number);
  const ap = hh >= 12 ? "pm" : "am";
  return `${((hh + 11) % 12) + 1}${mm ? `:${String(mm).padStart(2, "0")}` : ""} ${ap}`;
};

export const formatHours = (h: Hours) =>
  `${clockLabel(h.open)} – ${clockLabel(h.close)}`;

/** "2026-12-19" → "Sat, 19 Dec 2026" (the date as written, no time zone shift). */
export const longDate = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const npr = (n: number) => `NRS ${n.toLocaleString("en-IN")}`;

/** English time-of-day greeting for the current Nepal time. */
export function timeGreeting(now = new Date()) {
  const h = nepalNow(now).hours;
  if (h >= 5 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  if (h >= 17 && h < 22) return "Good evening";
  return "Up late? Good night";
}

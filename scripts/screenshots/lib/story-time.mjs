/**
 * story-time.mjs — the story clock, computed from the capture day.
 *
 * D0 = capture day (UTC). "Now" = D0 09:40 UTC (content plan §1). The browser clock is pinned to NOW at capture.
 * If the seed runs before 09:40 UTC, D0 is yesterday so NOW is never in the server's future.
 * Override with PAPERCLIP_SCREENSHOT_D0=YYYY-MM-DD (must be today or earlier, same UTC month as the real date).
 *
 * T("D-2 11:34") → Date. T("D0 08:52"). T("now-48m"). Weekday words come from D0 (never hard-coded).
 */
const NOW_HH = 9, NOW_MM = 40;

function pickD0() {
  if (process.env.PAPERCLIP_SCREENSHOT_D0) return new Date(`${process.env.PAPERCLIP_SCREENSHOT_D0}T00:00:00Z`);
  const real = new Date();
  const today = new Date(Date.UTC(real.getUTCFullYear(), real.getUTCMonth(), real.getUTCDate()));
  const anchorToday = new Date(today.getTime() + (NOW_HH * 60 + NOW_MM) * 60_000);
  return real >= anchorToday ? today : new Date(today.getTime() - 86_400_000);
}

export const D0 = pickD0();
export const NOW = new Date(D0.getTime() + (NOW_HH * 60 + NOW_MM) * 60_000);
export const DAY = 86_400_000, H = 3_600_000, M = 60_000;

/** "D-3 14:05" | "D0 08:52" | "D0 08:52:17" | "now-48m" | "now-2h10m" | Date → Date */
export function T(s) {
  if (s instanceof Date) return s;
  if (/^\d{4}-\d{2}-\d{2}T/.test(s)) return new Date(s);
  let m = /^D([+-]\d+|0) (\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(s);
  if (m) return new Date(D0.getTime() + Number(m[1]) * DAY + (Number(m[2]) * 60 + Number(m[3])) * M + Number(m[4] ?? 0) * 1000);
  m = /^now(?:-(?:(\d+)h)?(?:(\d+)m)?)?$/.exec(s);
  if (m) return new Date(NOW.getTime() - (Number(m[1] ?? 0) * H + Number(m[2] ?? 0) * M));
  throw new Error(`bad time "${s}"`);
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
/** Weekday name of D+k. */
export const wd = (k) => WEEKDAYS[new Date(D0.getTime() + k * DAY).getUTCDay()];
/** Cron weekday number (0=Sun) of D+k. */
export const wdNum = (k) => new Date(D0.getTime() + k * DAY).getUTCDay();
export const isWeekend = (k) => [0, 6].includes(wdNum(k));
export const monthStart = new Date(Date.UTC(NOW.getUTCFullYear(), NOW.getUTCMonth(), 1));

/** Template words used in content strings: {D0}, {D+1}, {D-1}, {D-3}… → weekday names. */
export function words(text) {
  return text.replace(/\{D([+-]\d+|0)\}/g, (_, k) => wd(Number(k)));
}

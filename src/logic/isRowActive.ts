import type { Row } from "../types/row";
import { toMinutes } from "./time";

/** המטרה: להפוך YYYY-MM-DD ל-Date מקומי */
function parseDateLocal(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** המטרה: בודק אם היום מתאים ל-repeat */
function matchesRepeat(now: Date, start: Date, repeat: "none" | "daily" | "weekly" | "monthly"): boolean {
  if (repeat === "none") return true;
  if (repeat === "daily") return true;

  if (repeat === "weekly") {
    // אותו יום בשבוע כמו dateFrom
    return now.getDay() === start.getDay();
  }

  // monthly: אותו "יום בחודש" כמו dateFrom (למשל כל 15 בחודש)
  return now.getDate() === start.getDate();
}

/**
 * המטרה: האם שורה פעילה "עכשיו" לפי schedule + repeat.
 * - בלי schedule => תמיד פעיל
 * - בתוך dateFrom-dateTo חובה
 * - timeRange אופציונלי
 * - repeat (בונוס)
 */
export function isRowActive(row: Row, now: Date): boolean {
  const s = row.schedule;
  if (!s) return true;

  const start = parseDateLocal(s.dateFrom);
  const end = parseDateLocal(s.dateTo);

  // "היום" בלי שעה
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (today < start || today > end) return false;

  const repeatMode = typeof s.repeat === "string" ? s.repeat : (s.repeat?.mode ?? "none");
  if (!matchesRepeat(today, start, repeatMode)) return false;

  if (!s.timeRange) return true;

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const from = toMinutes(s.timeRange.from);
  const to = toMinutes(s.timeRange.to);
  const mode = s.repeat?.mode ?? "none";

if (mode === "weekly") {
  const selected = s.repeat?.weekdays ?? [];
  if (selected.length === 0) return false;
  if (!selected.includes(today.getDay())) return false;
}

if (mode === "monthly") {
  const startDay = start.getDate();
  if (today.getDate() !== startDay) return false;
}
// daily = תמיד בתוך טווח התאריכים

  return nowMinutes >= from && nowMinutes <= to;
}
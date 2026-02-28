// לוגיקה עסקית לבדיקת נראות שורה בזמן נתון לפי תאריכים, שעות וחזרתיות.
import type { Row } from "../types/row";
import { isScheduleActiveAt } from "./scheduleValidation";

// מחזיר האם שורה פעילה כעת בהתאם לכללי התזמון שהוגדרו עליה.
export function isRowActive(row: Row, now: Date): boolean {
  const s = row.schedule;
  if (!s) return true;
  return isScheduleActiveAt(s, now);
}

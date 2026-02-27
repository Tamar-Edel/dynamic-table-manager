/**
 * המטרה: פונקציות עזר לעבודה עם זמן בצורה פשוטה וברורה.
 */
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export function isValidDateStr(s: string): boolean {
  // "YYYY-MM-DD" בסיסי
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

export function isValidTimeStr(s: string): boolean {
  // "HH:mm" בסיסי
  return /^\d{2}:\d{2}$/.test(s);
}
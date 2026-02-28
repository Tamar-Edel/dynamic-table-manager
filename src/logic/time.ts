// פונקציות עזר לעבודה עם ערכי זמן/תאריך בפורמטים של הטפסים.
// ממירה מחרוזת שעה בפורמט HH:MM למספר דקות מתחילת היום.
export function toMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

// בודקת האם מחרוזת תאריך תואמת לפורמט YYYY-MM-DD.
export function isValidDateStr(s: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(s);
}

// בודקת האם מחרוזת שעה תואמת לפורמט HH:MM.
export function isValidTimeStr(s: string): boolean {
  return /^\d{2}:\d{2}$/.test(s);
}

// פונקציות עזר לרוטציה/פאג'ינציה של שורות במסך ה-preview.
// מחזירה כמה עמודים נדרשים להצגת כל השורות לפי rowsPerPage.
export function getPageCount(total: number, rowsPerPage: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, rowsPerPage)));
}

// מחזירה את תת-הרשימה של עמוד מסוים מתוך כל הרשימה.
export function slicePage<T>(items: T[], pageIndex: number, rowsPerPage: number): T[] {
  const safeRpp = Math.max(1, rowsPerPage);
  const start = pageIndex * safeRpp;
  return items.slice(start, start + safeRpp);
}

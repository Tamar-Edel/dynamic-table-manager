/**
 * המטרה: רוטציה של תצוגה - להציג "עמודים" של שורות.
 * לדוגמה: 5 שורות בעמוד, כל 8 שניות מתקדמים לעמוד הבא.
 */
export function getPageCount(total: number, rowsPerPage: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, rowsPerPage)));
}

export function slicePage<T>(items: T[], pageIndex: number, rowsPerPage: number): T[] {
  const safeRpp = Math.max(1, rowsPerPage);
  const start = pageIndex * safeRpp;
  return items.slice(start, start + safeRpp);
}
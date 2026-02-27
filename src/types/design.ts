/**
 * המטרה: להגדיר את כל הגדרות העיצוב וההתנהגות של התצוגה (Display Design).
 * אלו הגדרות שמשפיעות רק על ה-Preview ועל המסך הציבורי, לא על התוכן עצמו.
 */
export type EmptyStateBehavior = "placeholder" | "hideTable";

export type DesignSettings = {
  fontSizePx: number;
  rowHeightPx: number;
  textColor: string;
  backgroundColor: string;

  rowsPerPage: number;
  secondsPerPage: number;

  emptyStateBehavior: EmptyStateBehavior;
};
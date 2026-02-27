import type { Schedule } from "./schedule";

/**
 * המטרה: לייצג שורה בטבלה.
 * הערה: schedule אופציונלי.
 */
export type Row = {
  id: string;
  text: string;
  schedule?: Schedule;
};
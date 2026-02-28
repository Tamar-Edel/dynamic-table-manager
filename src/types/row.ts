// הגדרת טיפוס של שורה בטבלה: מזהה, תוכן ותזמון אופציונלי.
import type { Schedule } from "./schedule";

export type Row = {
  id: string;
  text: string;
  schedule?: Schedule;
};

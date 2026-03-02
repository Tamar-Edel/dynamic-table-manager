// Business logic for determining row visibility at a given time based on dates, times, and recurrence.
import type { Row } from "../types/row";
import { isScheduleActiveAt } from "./scheduleValidation";

// Returns whether the row is currently active according to its schedule rules.
export function isRowActive(row: Row, now: Date): boolean {
  const s = row.schedule;
  if (!s) return true;
  return isScheduleActiveAt(s, now);
}

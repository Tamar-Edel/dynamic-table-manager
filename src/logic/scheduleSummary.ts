import type { Schedule } from "../types/schedule";

/** המטרה: תקציר תזמון ברור כולל Repeat */
export function scheduleSummary(schedule?: Schedule): string {
  if (!schedule) return "Always visible";

  const datePart = `${schedule.dateFrom} → ${schedule.dateTo}`;
  const timePart = schedule.timeRange ? `${schedule.timeRange.from}–${schedule.timeRange.to}` : "all day";
  const repeatPart = schedule.repeat && schedule.repeat.mode !== "none" ? `, repeat: ${schedule.repeat.mode}` : "";

  return `${datePart}, ${timePart}${repeatPart}`;
}
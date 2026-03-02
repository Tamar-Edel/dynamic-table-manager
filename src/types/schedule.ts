// Type definitions for the scheduling mechanism (schedule type, dates, times, and recurrence).
export type ScheduleType = "oneTime" | "recurring";
export type RepeatMode = "daily" | "weekly" | "monthly";

export type TimeRange = { from: string; to: string };

export type Schedule = {
  scheduleType: ScheduleType;
  dateFrom: string;
  dateTo?: string; // one-time: required, recurring: optional (until)
  allDay: boolean;
  timeRange?: TimeRange;

  repeat?: {
    mode: RepeatMode;
    weekdays?: number[]; // weekly only: 0=Sunday ... 6=Saturday
    dayOfMonth?: number; // monthly only: 1..31 (months without that day are skipped)
  };
};

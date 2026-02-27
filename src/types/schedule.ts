export type RepeatMode = "none" | "daily" | "weekly" | "monthly";

export type TimeRange = { from: string; to: string };

export type Schedule = {
  dateFrom: string;
  dateTo: string;
  timeRange?: TimeRange;

  repeat?: {
    mode: RepeatMode;
    weekdays?: number[]; // רק ל-weekly: 0=Sunday ... 6=Saturday
  };
};
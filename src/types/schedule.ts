// הגדרות טיפוסים למנגנון התזמון (סוג תזמון, תאריכים, שעות וחזרתיות).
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
    dayOfMonth?: number; // monthly only: 1..31 (חודשים ללא יום כזה מדלגים)
  };
};

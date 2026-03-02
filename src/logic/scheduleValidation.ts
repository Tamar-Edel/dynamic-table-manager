// Single source of truth for schedule rules: validation, status calculation, active state, and occurrence prediction.
import type { RepeatMode, Schedule, ScheduleType } from "../types/schedule";
import { toMinutes } from "./time";

export type ScheduleDraft = {
  scheduleType: ScheduleType;
  dateFrom: string;
  dateTo: string;
  hasEndDate: boolean;
  allDay: boolean;
  timeFrom: string;
  timeTo: string;
  repeatMode: RepeatMode | "";
  weekdays: number[];
  dayOfMonth: number | null;
};

export type ScheduleStatus = "active" | "upcoming" | "expired";

function parseDateLocal(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function isDateStr(dateStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}

function hasValidTimePair(from: string, to: string): boolean {
  if (!from || !to) return false;
  return toMinutes(to) > toMinutes(from);
}

function isWithinDateRange(schedule: Schedule, now: Date): boolean {
  const start = parseDateLocal(schedule.dateFrom);
  const today = startOfDay(now);
  if (today < start) return false;
  if (!schedule.dateTo) return true;
  const end = parseDateLocal(schedule.dateTo);
  return today <= end;
}

function repeatMatchesToday(schedule: Schedule, now: Date): boolean {
  if (schedule.scheduleType === "oneTime") return true;
  const mode = schedule.repeat?.mode;
  if (!mode) return false;

  if (mode === "daily") return true;

  if (mode === "weekly") {
    const selected = schedule.repeat?.weekdays ?? [];
    return selected.length > 0 && selected.includes(now.getDay());
  }

  const day = schedule.repeat?.dayOfMonth;
  if (!day) return false;
  return now.getDate() === day;
}

function hasOccurrenceInRange(schedule: Schedule): boolean {
  const start = parseDateLocal(schedule.dateFrom);
  if (!schedule.dateTo) return true;
  const end = parseDateLocal(schedule.dateTo);
  const probe = new Date(start);
  while (probe <= end) {
    if (repeatMatchesToday(schedule, probe)) return true;
    probe.setDate(probe.getDate() + 1);
  }
  return false;
}

function timeMatchesNow(schedule: Schedule, now: Date): boolean {
  if (schedule.allDay) return true;
  if (!schedule.timeRange) return false;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return nowMinutes >= toMinutes(schedule.timeRange.from) && nowMinutes < toMinutes(schedule.timeRange.to);
}

// Validates a schedule draft and returns a list of clear error messages for the user.
export function validateScheduleDraft(draft: ScheduleDraft, now: Date = new Date()): string[] {
  const errors: string[] = [];
  const today = startOfDay(now);

  if (!isDateStr(draft.dateFrom)) {
    errors.push("Select a valid start date.");
    return errors;
  }
  if (draft.scheduleType === "oneTime" || draft.hasEndDate) {
    if (!isDateStr(draft.dateTo)) {
      errors.push("Select a valid end date.");
      return errors;
    }
  }

  const start = parseDateLocal(draft.dateFrom);
  const end = draft.dateTo ? parseDateLocal(draft.dateTo) : null;

  if (end && end < start) {
    errors.push("End date must be on or after start date.");
  }

  if (end && end < today) {
    errors.push("This schedule is fully in the past. Update dates to save.");
  }

  const timeEntered = !!draft.timeFrom || !!draft.timeTo;
  const timeComplete = !!draft.timeFrom && !!draft.timeTo;

  if (!draft.allDay) {
    if (!timeComplete) {
      errors.push("Set both start and end times, or enable all day.");
    } else if (!hasValidTimePair(draft.timeFrom, draft.timeTo)) {
      errors.push("End time must be after start time. Overnight ranges are not supported.");
    }
  } else if (timeEntered) {
    errors.push("Clear time fields when all day is enabled.");
  }

  if (draft.scheduleType === "recurring") {
    if (!draft.repeatMode) {
      errors.push("Select a repeat pattern for recurring schedules.");
    }
    if (draft.repeatMode === "weekly" && draft.weekdays.length === 0) {
      errors.push("Select at least one weekday for weekly repeat.");
    }
    if (draft.repeatMode === "monthly" && !draft.dayOfMonth) {
      errors.push("Select a day of month for monthly repeat.");
    }
    if (errors.length === 0) {
      const schedule = buildScheduleFromDraft(draft);
      if (!hasOccurrenceInRange(schedule)) {
        errors.push("No recurring occurrences exist inside the selected date range. Adjust date range or repeat rule.");
      }
    }
  }

  return errors;
}

// Builds a valid Schedule object from a validated form draft.
export function buildScheduleFromDraft(draft: ScheduleDraft): Schedule {
  const repeat =
    draft.scheduleType === "recurring" && draft.repeatMode
      ? {
          mode: draft.repeatMode,
          weekdays: draft.repeatMode === "weekly" ? draft.weekdays : undefined,
          dayOfMonth: draft.repeatMode === "monthly" ? draft.dayOfMonth ?? undefined : undefined,
        }
      : undefined;

  return {
    scheduleType: draft.scheduleType,
    dateFrom: draft.dateFrom,
    dateTo: draft.scheduleType === "oneTime" || draft.hasEndDate ? draft.dateTo : undefined,
    allDay: draft.allDay,
    timeRange: draft.allDay ? undefined : { from: draft.timeFrom, to: draft.timeTo },
    repeat,
  };
}

// Returns whether the schedule is active at the given moment using the same rules as the Preview.
export function isScheduleActiveAt(schedule: Schedule, now: Date): boolean {
  if (!isWithinDateRange(schedule, now)) return false;
  if (!repeatMatchesToday(schedule, now)) return false;
  return timeMatchesNow(schedule, now);
}

// Returns a simple display status: active now / upcoming / expired.
export function getScheduleStatus(schedule: Schedule, now: Date): ScheduleStatus {
  if (isScheduleActiveAt(schedule, now)) return "active";
  const today = startOfDay(now);
  if (schedule.dateTo) {
    const end = parseDateLocal(schedule.dateTo);
    if (end < today) return "expired";
  }
  return "upcoming";
}

// Produces the next N occurrences (at day resolution) for user-friendly display.
export function getNextOccurrences(schedule: Schedule, now: Date, limit = 5): string[] {
  if (limit <= 0) return [];
  const start = parseDateLocal(schedule.dateFrom);
  const end = schedule.dateTo ? parseDateLocal(schedule.dateTo) : null;
  const cursor = startOfDay(now) > start ? startOfDay(now) : start;
  const dates: string[] = [];
  const probe = new Date(cursor);
  let safety = 0;

  while ((end ? probe <= end : safety < 366 * 3) && dates.length < limit) {
    if (repeatMatchesToday(schedule, probe)) {
      const yyyy = probe.getFullYear();
      const mm = String(probe.getMonth() + 1).padStart(2, "0");
      const dd = String(probe.getDate()).padStart(2, "0");
      dates.push(`${yyyy}-${mm}-${dd}`);
    }
    probe.setDate(probe.getDate() + 1);
    safety += 1;
  }

  return dates;
}

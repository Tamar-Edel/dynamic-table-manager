import type { Schedule } from "../types/schedule";
import { getScheduleStatus, type ScheduleStatus } from "./scheduleValidation";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function formatDateHuman(dateStr: string): string {
  const d = new Date(dateStr + "T00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function repeatLabel(schedule: Schedule): string {
  if (schedule.scheduleType === "oneTime") return "One-time";
  const mode = schedule.repeat?.mode;
  if (!mode) return "Recurring";
  if (mode === "daily") return "Every day";
  if (mode === "weekly") {
    const days = (schedule.repeat?.weekdays ?? [])
      .slice()
      .sort((a, b) => a - b)
      .map((d) => DAY_NAMES[d]);
    return days.length > 0 ? `Every ${days.join(", ")}` : "Weekly";
  }
  if (mode === "monthly") {
    const day = schedule.repeat?.dayOfMonth ?? new Date(schedule.dateFrom + "T00:00").getDate();
    return `Monthly on day ${day}`;
  }
  return "";
}

export function scheduleSummary(schedule?: Schedule): string {
  if (!schedule) return "Always visible";

  const timePart = schedule.allDay
    ? "All day"
    : schedule.timeRange
      ? `${schedule.timeRange.from}\u2013${schedule.timeRange.to}`
      : "";

  if (schedule.scheduleType === "oneTime") {
    const datePart =
      schedule.dateTo && schedule.dateTo !== schedule.dateFrom
        ? `${formatDateHuman(schedule.dateFrom)} to ${formatDateHuman(schedule.dateTo)}`
        : formatDateHuman(schedule.dateFrom);
    return [datePart, timePart].filter(Boolean).join(" \u00b7 ");
  }

  const parts = [repeatLabel(schedule), timePart].filter(Boolean);
  if (schedule.dateTo) {
    parts.push(`until ${formatDateHuman(schedule.dateTo)}`);
  }
  return parts.join(" \u00b7 ");
}

export type RowStatusInfo = {
  label: string;
  status: ScheduleStatus | "always";
  summary: string;
};

export function getRowStatusInfo(schedule?: Schedule): RowStatusInfo {
  if (!schedule) {
    return { label: "Always visible", status: "always", summary: "Always visible" };
  }
  const status = getScheduleStatus(schedule, new Date());
  const summary = scheduleSummary(schedule);
  switch (status) {
    case "active":
      return { label: "Active now", status: "active", summary };
    case "upcoming":
      return { label: "Upcoming", status: "upcoming", summary };
    case "expired":
      return { label: "Expired", status: "expired", summary };
  }
}

import { describe, expect, it } from "vitest";
import { isRowActive } from "../isRowActive";
import { buildScheduleFromDraft, getScheduleStatus, isScheduleActiveAt, validateScheduleDraft, type ScheduleDraft } from "../scheduleValidation";

function baseDraft(): ScheduleDraft {
  return {
    scheduleType: "oneTime",
    dateFrom: "2026-03-10",
    dateTo: "2026-03-12",
    hasEndDate: true,
    allDay: true,
    timeFrom: "",
    timeTo: "",
    repeatMode: "",
    weekdays: [],
    dayOfMonth: null,
  };
}

describe("scheduleValidation", () => {
  it("rejects end date before start date", () => {
    const d = baseDraft();
    d.dateFrom = "2026-03-12";
    d.dateTo = "2026-03-10";
    expect(validateScheduleDraft(d, new Date("2026-03-01T10:00:00")).length).toBeGreaterThan(0);
  });

  it("rejects schedule entirely in the past", () => {
    const d = baseDraft();
    d.dateFrom = "2026-03-01";
    d.dateTo = "2026-03-02";
    const errs = validateScheduleDraft(d, new Date("2026-03-03T09:00:00"));
    expect(errs.some((e) => e.includes("past"))).toBe(true);
  });

  it("rejects cross-midnight and equal times", () => {
    const d = baseDraft();
    d.allDay = false;
    d.timeFrom = "22:00";
    d.timeTo = "02:00";
    expect(validateScheduleDraft(d, new Date("2026-03-01T10:00:00")).length).toBeGreaterThan(0);

    d.timeFrom = "09:00";
    d.timeTo = "09:00";
    expect(validateScheduleDraft(d, new Date("2026-03-01T10:00:00")).length).toBeGreaterThan(0);
  });

  it("requires weekdays for weekly recurring", () => {
    const d = baseDraft();
    d.scheduleType = "recurring";
    d.hasEndDate = true;
    d.repeatMode = "weekly";
    d.allDay = true;
    d.weekdays = [];
    expect(validateScheduleDraft(d, new Date("2026-03-01T10:00:00")).length).toBeGreaterThan(0);
  });

  it("marks status as active/upcoming/expired", () => {
    const d = baseDraft();
    const s = buildScheduleFromDraft(d);
    expect(getScheduleStatus(s, new Date("2026-03-11T12:00:00"))).toBe("active");
    expect(getScheduleStatus(s, new Date("2026-03-09T12:00:00"))).toBe("upcoming");
    expect(getScheduleStatus(s, new Date("2026-03-13T12:00:00"))).toBe("expired");
  });

  it("keeps isRowActive aligned with schedule source of truth", () => {
    const d = baseDraft();
    d.allDay = false;
    d.timeFrom = "09:00";
    d.timeTo = "17:00";
    const s = buildScheduleFromDraft(d);
    const now = new Date("2026-03-10T12:00:00");
    expect(isScheduleActiveAt(s, now)).toBe(true);
    expect(isRowActive({ id: "r1", text: "X", schedule: s }, now)).toBe(true);
  });

  it("monthly day 31 skips shorter months", () => {
    const d = baseDraft();
    d.scheduleType = "recurring";
    d.hasEndDate = true;
    d.repeatMode = "monthly";
    d.allDay = true;
    d.dayOfMonth = 31;
    d.dateFrom = "2026-01-01";
    d.dateTo = "2026-04-30";
    const s = buildScheduleFromDraft(d);
    expect(isScheduleActiveAt(s, new Date("2026-02-28T12:00:00"))).toBe(false);
    expect(isScheduleActiveAt(s, new Date("2026-03-31T12:00:00"))).toBe(true);
  });

  it("allows recurring schedule without end date", () => {
    const d = baseDraft();
    d.scheduleType = "recurring";
    d.hasEndDate = false;
    d.dateTo = "";
    d.repeatMode = "daily";
    const errs = validateScheduleDraft(d, new Date("2026-03-01T10:00:00"));
    expect(errs.length).toBe(0);
    const s = buildScheduleFromDraft(d);
    expect(s.dateTo).toBeUndefined();
  });
});

import { useState } from "react";
import type { RepeatMode, Schedule, ScheduleType } from "../../types/schedule";
import { Modal } from "../../ui/Modal";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { SectionTitle } from "../../ui/SectionTitle";
import { InfoTip } from "../../ui/InfoTip";
import { Hint } from "../../ui/Hint";
import {
  buildScheduleFromDraft,
  getScheduleStatus,
  type ScheduleDraft,
  validateScheduleDraft,
} from "../../logic/scheduleValidation";
import s from "./ScheduleModal.module.css";

const REPEAT_LABELS: Record<RepeatMode, string> = {
  daily: "Daily",
  weekly: "Weekly",
  monthly: "Monthly",
};

const WEEKDAYS = [
  { label: "Sun", v: 0 },
  { label: "Mon", v: 1 },
  { label: "Tue", v: 2 },
  { label: "Wed", v: 3 },
  { label: "Thu", v: 4 },
  { label: "Fri", v: 5 },
  { label: "Sat", v: 6 },
];

function todayDateStr(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function deriveDraft(initial?: Schedule): ScheduleDraft {
  const today = todayDateStr();
  const scheduleType: ScheduleType = initial?.scheduleType ?? "recurring";
  const allDay = initial?.allDay ?? !initial?.timeRange;
  const dateFrom = initial?.dateFrom ?? today;
  const hasEndDate = scheduleType === "oneTime" ? true : !!initial?.dateTo;
  return {
    scheduleType,
    dateFrom,
    dateTo: initial?.dateTo ?? (scheduleType === "oneTime" ? dateFrom : ""),
    hasEndDate,
    allDay,
    timeFrom: initial?.timeRange?.from ?? "",
    timeTo: initial?.timeRange?.to ?? "",
    repeatMode: scheduleType === "recurring" ? initial?.repeat?.mode ?? "daily" : "",
    weekdays: initial?.repeat?.weekdays ?? [],
    dayOfMonth: initial?.repeat?.dayOfMonth ?? (dateFrom ? new Date(dateFrom + "T00:00").getDate() : null),
  };
}

function draftSummary(draft: ScheduleDraft): string {
  if (!draft.dateFrom) return "Choose dates to see a schedule summary.";
  if (draft.scheduleType === "oneTime" && !draft.dateTo) return "Choose an end date for one-time schedule.";
  if (draft.scheduleType === "recurring" && draft.hasEndDate && !draft.dateTo) return "Choose an until date or disable end date.";
  const typePart = draft.scheduleType === "oneTime" ? "One-time" : "Recurring";
  const timePart = draft.allDay ? "all day" : draft.timeFrom && draft.timeTo ? `${draft.timeFrom}-${draft.timeTo}` : "time not complete";
  const windowPart = draft.scheduleType === "oneTime"
    ? `${draft.dateFrom} to ${draft.dateTo}`
    : draft.hasEndDate && draft.dateTo
      ? `starts ${draft.dateFrom}, until ${draft.dateTo}`
      : `starts ${draft.dateFrom}, no end date`;
  if (draft.scheduleType === "oneTime") {
    return `${typePart}: active window ${windowPart}, ${timePart}.`;
  }
  if (!draft.repeatMode) return `${typePart}: ${windowPart}, repeat not selected, ${timePart}.`;
  if (draft.repeatMode === "weekly") {
    const days = draft.weekdays.map((d) => WEEKDAYS.find((w) => w.v === d)?.label).filter(Boolean).join(", ");
    return `${typePart}: ${windowPart}, repeats every ${days || "?"}, ${timePart}.`;
  }
  if (draft.repeatMode === "monthly") {
    return `${typePart}: ${windowPart}, repeats on day ${draft.dayOfMonth ?? "?"} each month, ${timePart}.`;
  }
  return `${typePart}: ${windowPart}, repeats every day, ${timePart}.`;
}

export function ScheduleModal(props: {
  open: boolean;
  onClose: () => void;
  initial?: Schedule;
  onSave: (schedule?: Schedule) => void;
  rowText?: string;
}) {
  const [draft, setDraft] = useState<ScheduleDraft>(() => deriveDraft(props.initial));
  const errors = validateScheduleDraft(draft);
  const canSave = errors.length === 0;
  const summary = draftSummary(draft);

  const statusText = canSave ? getScheduleStatus(buildScheduleFromDraft(draft), new Date()) : "upcoming";

  const displayRowText = props.rowText?.trim() || "New row";
  const modalTitle = `Schedule: ${displayRowText.length > 40 ? displayRowText.slice(0, 40) + "\u2026" : displayRowText}`;

  return (
    <Modal title={modalTitle} open={props.open} onClose={props.onClose}>
      <SectionTitle>Schedule type</SectionTitle>
      <div className={s.radioGroup}>
        <label className={s.radioLabel}>
          <input
            type="radio"
            name="scheduleType"
            checked={draft.scheduleType === "oneTime"}
            onChange={() =>
              setDraft((prev) => ({
                ...prev,
                scheduleType: "oneTime",
                hasEndDate: true,
                dateTo: prev.dateTo || prev.dateFrom,
                repeatMode: "",
                weekdays: [],
                dayOfMonth: null,
              }))
            }
          />
          One-time
        </label>
        <label className={s.radioLabel}>
          <input
            type="radio"
            name="scheduleType"
            checked={draft.scheduleType === "recurring"}
            onChange={() =>
              setDraft((prev) => ({
                ...prev,
                scheduleType: "recurring",
                hasEndDate: false,
                dateTo: "",
                repeatMode: prev.repeatMode || "daily",
              }))
            }
          />
          Recurring
        </label>
      </div>

      <SectionTitle>Date Range</SectionTitle>
      <div className={s.gridSpaced}>
        <div>
          <InfoTip
            label={draft.scheduleType === "oneTime" ? "From" : "Start date"}
            tip={draft.scheduleType === "oneTime" ? "First day of the active window." : "When this recurring schedule begins."}
          />
          <Input type="date" value={draft.dateFrom} onChange={(e) => setDraft((prev) => ({ ...prev, dateFrom: e.target.value }))} />
        </div>
        {draft.scheduleType === "oneTime" ? (
          <div>
            <InfoTip label="To" tip="Last day of the active window." />
            <Input type="date" value={draft.dateTo} onChange={(e) => setDraft((prev) => ({ ...prev, dateTo: e.target.value }))} />
          </div>
        ) : (
          <div>
            <label className={s.radioLabel}>
              <input
                type="checkbox"
                checked={draft.hasEndDate}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    hasEndDate: e.target.checked,
                    dateTo: e.target.checked ? prev.dateTo : "",
                  }))
                }
              />
              Set end date
            </label>
            <Input
              type="date"
              value={draft.dateTo}
              disabled={!draft.hasEndDate}
              onChange={(e) => setDraft((prev) => ({ ...prev, dateTo: e.target.value }))}
            />
          </div>
        )}
      </div>

      <SectionTitle>Time</SectionTitle>
      <label className={s.radioLabel}>
        <input type="checkbox" checked={draft.allDay} onChange={(e) => setDraft((prev) => ({ ...prev, allDay: e.target.checked, ...(e.target.checked ? { timeFrom: "", timeTo: "" } : {}) }))} />
        All day
      </label>
      <div className={s.gridSpaced}>
        <div>
          <InfoTip label="From" tip="Start time each active day." />
          <Input
            type="time"
            value={draft.timeFrom}
            disabled={draft.allDay}
            onChange={(e) => setDraft((prev) => ({ ...prev, timeFrom: e.target.value }))}
          />
        </div>
        <div>
          <InfoTip label="To" tip="End time each active day." />
          <Input type="time" value={draft.timeTo} disabled={draft.allDay} onChange={(e) => setDraft((prev) => ({ ...prev, timeTo: e.target.value }))} />
        </div>
      </div>

      {draft.scheduleType === "recurring" && (
        <>
          <SectionTitle>Repeat Rule</SectionTitle>
          <div className={s.radioGroup}>
            {(["daily", "weekly", "monthly"] as const).map((m) => (
              <label key={m} className={s.radioLabel}>
                <input type="radio" name="repeatMode" checked={draft.repeatMode === m} onChange={() => setDraft((prev) => ({ ...prev, repeatMode: m }))} />
                {REPEAT_LABELS[m]}
              </label>
            ))}
          </div>

          {draft.repeatMode === "weekly" && (
            <div className={s.weekdaysSection}>
              <InfoTip label="Which days?" tip="Select the days of the week this row should appear." />
              <div className={s.weekdaysGrid}>
                {WEEKDAYS.map((d) => (
                  <label key={d.v} className={s.radioLabel}>
                    <input
                      type="checkbox"
                      checked={draft.weekdays.includes(d.v)}
                      onChange={() => {
                        setDraft((prev) => ({
                          ...prev,
                          weekdays: prev.weekdays.includes(d.v) ? prev.weekdays.filter((x) => x !== d.v) : [...prev.weekdays, d.v],
                        }));
                      }}
                    />
                    {d.label}
                  </label>
                ))}
              </div>
            </div>
          )}

          {draft.repeatMode === "monthly" && (
            <div className={s.monthlyHint}>
              <InfoTip label="Day of month" tip="If a month has no such day, that month is skipped (e.g. day 31 skips April)." />
              <Input
                type="number"
                min={1}
                max={31}
                value={draft.dayOfMonth ?? ""}
                onChange={(e) => setDraft((prev) => ({ ...prev, dayOfMonth: Number(e.target.value || 1) }))}
              />
            </div>
          )}
        </>
      )}

      <div className={s.summaryBox}>
        <Hint>Summary: {summary}</Hint>
        <span className={`${s.status} ${statusText === "active" ? s.statusActive : statusText === "expired" ? s.statusExpired : s.statusUpcoming}`}>
          {statusText === "active" ? "Active now" : statusText === "expired" ? "Expired" : "Upcoming"}
        </span>
      </div>

      <div className={s.footer}>
        {errors.length > 0 && (
          <div className={s.validationHint}>
            {errors[0]}
          </div>
        )}

        <div className={s.actions}>
          {props.initial && (
            <button
              className={s.removeLink}
              onClick={() => {
                props.onSave(undefined);
                props.onClose();
              }}
            >
              Remove schedule
            </button>
          )}
          <Button
            variant="primary"
            disabled={!canSave}
            onClick={() => {
              props.onSave(buildScheduleFromDraft(draft));
              props.onClose();
            }}
          >
            Save
          </Button>
        </div>
      </div>
    </Modal>
  );
}

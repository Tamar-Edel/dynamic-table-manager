import { useEffect, useMemo, useState } from "react";
import type { Schedule } from "../../types/schedule";
import { Modal } from "../../ui/Modal";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { SectionTitle } from "../../ui/SectionTitle";
import { Hint } from "../../ui/Hint";

/**
 * טופס קטן במודאל שיוצר/מוחק schedule לשורה ומחזיר את זה להורה.
 * כולל Bonus: Repeat (daily/weekly/monthly) + בחירת ימים ל-weekly.
 */
export function ScheduleModal(props: {
  open: boolean;
  onClose: () => void;
  initial?: Schedule;
  onSave: (schedule?: Schedule) => void; // schedule undefined => remove schedule
}) {
  const init = useMemo(() => props.initial, [props.initial]);

  const [dateFrom, setDateFrom] = useState(init?.dateFrom ?? "");
  const [dateTo, setDateTo] = useState(init?.dateTo ?? "");
  const [timeFrom, setTimeFrom] = useState(init?.timeRange?.from ?? "");
  const [timeTo, setTimeTo] = useState(init?.timeRange?.to ?? "");

  const [repeatMode, setRepeatMode] = useState<"none" | "daily" | "weekly" | "monthly">(
    init?.repeat?.mode ?? "none"
  );
  const [weekdays, setWeekdays] = useState<number[]>(init?.repeat?.weekdays ?? []);

  useEffect(() => {
    if (!props.open) return;

    setDateFrom(init?.dateFrom ?? "");
    setDateTo(init?.dateTo ?? "");
    setTimeFrom(init?.timeRange?.from ?? "");
    setTimeTo(init?.timeRange?.to ?? "");
    setRepeatMode(init?.repeat?.mode ?? "none");
    setWeekdays(init?.repeat?.weekdays ?? []);
  }, [props.open, init]);

  const datesOk = dateFrom.length > 0 && dateTo.length > 0 && dateFrom <= dateTo;
  const weeklyOk = repeatMode !== "weekly" || weekdays.length > 0;
  const canSave = datesOk && weeklyOk;

  return (
    <Modal title="Schedule row" open={props.open} onClose={props.onClose}>
      <SectionTitle>טווח תאריכים</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        <div>
          <Hint>From</Hint>
          <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div>
          <Hint>To</Hint>
          <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
      </div>

      <SectionTitle>טווח שעות (אופציונלי)</SectionTitle>
      <Hint>אם לא תמלאי שעות — השורה תופיע כל היום בתוך טווח התאריכים.</Hint>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 8 }}>
        <div>
          <Hint>From</Hint>
          <Input type="time" value={timeFrom} onChange={(e) => setTimeFrom(e.target.value)} />
        </div>
        <div>
          <Hint>To</Hint>
          <Input type="time" value={timeTo} onChange={(e) => setTimeTo(e.target.value)} />
        </div>
      </div>

      <SectionTitle>Repeat (בונוס)</SectionTitle>
      <Hint>Repeat לא תלוי בשעות — אפשר גם “כל היום”. Weekly דורש בחירת ימים.</Hint>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 8 }}>
        {(["none", "daily", "weekly", "monthly"] as const).map((m) => (
          <label key={m} style={{ display: "flex", gap: 6, alignItems: "center" }}>
            <input type="radio" name="repeatMode" checked={repeatMode === m} onChange={() => setRepeatMode(m)} />
            {m}
          </label>
        ))}
      </div>

      {repeatMode === "weekly" && (
        <div style={{ marginTop: 10 }}>
          <div style={{ fontSize: 12, opacity: 0.75 }}>בחרי ימים בשבוע:</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
            {[
              { label: "א", v: 0 },
              { label: "ב", v: 1 },
              { label: "ג", v: 2 },
              { label: "ד", v: 3 },
              { label: "ה", v: 4 },
              { label: "ו", v: 5 },
              { label: "ש", v: 6 },
            ].map((d) => (
              <label key={d.v} style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <input
                  type="checkbox"
                  checked={weekdays.includes(d.v)}
                  onChange={() => {
                    setWeekdays((prev) => (prev.includes(d.v) ? prev.filter((x) => x !== d.v) : [...prev, d.v]));
                  }}
                />
                {d.label}
              </label>
            ))}
          </div>

          {!weeklyOk && (
            <div style={{ marginTop: 8 }}>
              <Hint>כדי לשמור Weekly: בחרי לפחות יום אחד.</Hint>
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", gap: 10, marginTop: 16, justifyContent: "flex-end" }}>
        <Button
          onClick={() => {
            props.onSave(undefined);
            props.onClose();
          }}
        >
          Remove schedule
        </Button>

        <Button
          disabled={!canSave}
          onClick={() => {
            const schedule: Schedule = {
              dateFrom,
              dateTo,
              timeRange: timeFrom && timeTo ? { from: timeFrom, to: timeTo } : undefined,
              repeat: {
                mode: repeatMode,
                weekdays: repeatMode === "weekly" ? weekdays : undefined,
              },
            };

            props.onSave(schedule);
            props.onClose();
          }}
        >
          Save
        </Button>
      </div>

      {!datesOk && (
        <div style={{ marginTop: 8 }}>
          <Hint>כדי לשמור: בחרי from/to תקינים (From לא אחרי To)</Hint>
        </div>
      )}
    </Modal>
  );
}
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { Row } from "../../types/row";
import type { DesignSettings } from "../../types/design";
import { PreviewScreen } from "./PreviewScreen";
import s from "./PreviewModal.module.css";
import barStyles from "./TimeTravelBar.module.css";

function toDateStr(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function toTimeStr(d: Date): string {
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function formatDateHuman(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dd = String(d).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  return `${dd}/${mm}/${y}`;
}

export function PreviewModal(props: { open: boolean; onClose: () => void; rows: Row[]; design: DesignSettings; tableName: string }) {
  const [selectedDate, setSelectedDate] = useState<string>(() => toDateStr(new Date()));
  const [customTimeEnabled, setCustomTimeEnabled] = useState(false);
  const [customTime, setCustomTime] = useState<string>("12:00");
  const [isSimulated, setIsSimulated] = useState(false);

  useEffect(() => {
    if (!props.open) return;
    const now = new Date();
    setSelectedDate(toDateStr(now));
    setCustomTimeEnabled(false);
    setCustomTime(toTimeStr(now));
    setIsSimulated(false);
  }, [props.open]);

  const previewDateTime = useMemo(() => {
    const [y, m, d] = selectedDate.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    if (customTimeEnabled) {
      const [h, min] = customTime.split(":").map(Number);
      date.setHours(h, min, 0, 0);
    } else {
      date.setHours(12, 0, 0, 0);
    }
    return date;
  }, [selectedDate, customTime, customTimeEnabled]);

  const simulatedTime = useMemo(() => (isSimulated ? previewDateTime : undefined), [isSimulated, previewDateTime]);

  useEffect(() => {
    if (!props.open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") props.onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [props.open, props.onClose]);

  if (!props.open) return null;

  function handleResetToNow() {
    const now = new Date();
    setSelectedDate(toDateStr(now));
    setCustomTime(toTimeStr(now));
    setCustomTimeEnabled(false);
    setIsSimulated(false);
  }

  function handleDateChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
      setSelectedDate(val);
      setIsSimulated(true);
    }
  }

  function handleTimeChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    if (val) {
      setCustomTime(val);
      setIsSimulated(true);
    }
  }

  const bannerText = customTimeEnabled
    ? `Previewing: ${formatDateHuman(selectedDate)} ${customTime}`
    : `Previewing: ${formatDateHuman(selectedDate)} (All day)`;

  return (
    <div
      className={s.overlay}
      role="dialog"
      aria-modal="true"
      aria-label="Preview"
      onClick={props.onClose}
      style={{ "--preview-bg": props.design.backgroundColor } as CSSProperties}
    >
      <button className={s.closeBtn} onClick={props.onClose} aria-label="Close">&times;</button>

      <div className={barStyles.toolbar} onClick={(e) => e.stopPropagation()}>
        <span className={barStyles.label}>Simulating time:</span>
        <input type="date" className={barStyles.input} value={selectedDate} onChange={handleDateChange} aria-label="Preview date" />
        {customTimeEnabled && (
          <input type="time" className={barStyles.input} value={customTime} onChange={handleTimeChange} aria-label="Preview time" />
        )}
        <button
          type="button"
          className={barStyles.timeToggle}
          onClick={() => {
            setCustomTimeEnabled((v) => !v);
            if (!isSimulated) setIsSimulated(true);
          }}
        >
          {customTimeEnabled ? "Use all day" : "Set specific time"}
        </button>
        <button className={barStyles.nowButton} onClick={handleResetToNow} type="button">
          ↺ Now
        </button>
      </div>

      {isSimulated && (
        <div className={barStyles.simulatingBanner} onClick={(e) => e.stopPropagation()}>
          <span className={barStyles.icon} aria-hidden>ℹ</span>
          <div className={barStyles.bannerContent}>
            <span className={barStyles.bannerPreviewing}>{bannerText}</span>
            <span className={barStyles.bannerMessage}>Time simulation active — not showing real-time content.</span>
          </div>
          <button type="button" className={barStyles.bannerResetBtn} onClick={handleResetToNow}>
            Reset to current time
          </button>
        </div>
      )}

      <div className={s.content} onClick={(e) => e.stopPropagation()}>
        <PreviewScreen
          rows={props.rows}
          design={props.design}
          tableName={props.tableName}
          simulatedTime={simulatedTime}
        />
      </div>
    </div>
  );
}

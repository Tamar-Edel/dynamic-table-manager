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

export function PreviewModal(props: { open: boolean; onClose: () => void; rows: Row[]; design: DesignSettings; tableName: string }) {
  const [simDate, setSimDate] = useState<string>("");
  const [simTime, setSimTime] = useState<string>("");
  const [isSimulating, setIsSimulating] = useState(false);

  useEffect(() => {
    if (!props.open) return;
    const now = new Date();
    setSimDate(toDateStr(now));
    setSimTime(toTimeStr(now));
    setIsSimulating(false);
  }, [props.open]);

  const simulatedTime = useMemo(() => {
    if (!isSimulating || !simDate) return undefined;
    const [year, month, day] = simDate.split("-").map(Number);
    const [hour, minute] = simTime.split(":").map(Number);
    return new Date(year, month - 1, day, hour ?? 0, minute ?? 0, 0);
  }, [isSimulating, simDate, simTime]);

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
    setSimDate(now.toISOString().slice(0, 10));
    setSimTime(now.toTimeString().slice(0, 5));
    setIsSimulating(false);
  }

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
        <input
          type="date"
          className={barStyles.input}
          value={simDate}
          onChange={(e) => {
            setSimDate(e.target.value);
            setIsSimulating(true);
          }}
        />
        <input
          type="time"
          className={barStyles.input}
          value={simTime}
          onChange={(e) => {
            setSimTime(e.target.value);
            setIsSimulating(true);
          }}
        />
        <button className={barStyles.nowButton} onClick={handleResetToNow} type="button">
          ↺ Now
        </button>
      </div>

      {isSimulating && (
        <div className={barStyles.simulatingBanner} onClick={(e) => e.stopPropagation()}>
          <span className={barStyles.icon}>⚠</span>
          Time simulation active — not showing real-time content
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

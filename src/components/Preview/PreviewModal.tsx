import { useEffect, type CSSProperties } from "react";
import type { Row } from "../../types/row";
import type { DesignSettings } from "../../types/design";
import { PreviewScreen } from "./PreviewScreen";
import s from "./PreviewModal.module.css";

export function PreviewModal(props: { open: boolean; onClose: () => void; rows: Row[]; design: DesignSettings; tableName: string }) {
  useEffect(() => {
    if (!props.open) return;
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") props.onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [props.open, props.onClose]);

  if (!props.open) return null;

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
      <div className={s.content} onClick={(e) => e.stopPropagation()}>
        <PreviewScreen rows={props.rows} design={props.design} tableName={props.tableName} />
      </div>
    </div>
  );
}

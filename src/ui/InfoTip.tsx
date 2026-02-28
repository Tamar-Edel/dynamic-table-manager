import type { ReactNode } from "react";
import s from "./InfoTip.module.css";

export function InfoTip(props: { label: ReactNode; tip?: string }) {
  return (
    <div className={s.wrapper}>
      <span className={s.label}>{props.label}</span>
      {props.tip && (
        <>
          <span className={s.icon} aria-label="Info">i</span>
          <span className={s.tooltip} role="tooltip">{props.tip}</span>
        </>
      )}
    </div>
  );
}

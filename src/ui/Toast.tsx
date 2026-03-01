import { useEffect, useState } from "react";
import s from "./Toast.module.css";

export function Toast(props: {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
  duration?: number;
}) {
  const [exiting, setExiting] = useState(false);
  const ms = props.duration ?? 5000;

  useEffect(() => {
    const t = window.setTimeout(() => setExiting(true), ms);
    return () => window.clearTimeout(t);
  }, [ms]);

  useEffect(() => {
    if (!exiting) return;
    const t = window.setTimeout(props.onDismiss, 200);
    return () => window.clearTimeout(t);
  }, [exiting, props.onDismiss]);

  return (
    <div className={`${s.toast}${exiting ? ` ${s.exiting}` : ""}`}>
      <span>{props.message}</span>
      <button
        className={s.undoBtn}
        onClick={() => {
          props.onUndo();
          setExiting(true);
        }}
      >
        Undo
      </button>
    </div>
  );
}

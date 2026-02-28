import { useEffect, type ReactNode } from "react";
import { Button } from "./Button";
import s from "./Modal.module.css";

export function Modal(props: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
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
    <div className={s.overlay} role="dialog" aria-modal="true" aria-label={props.title} onClick={props.onClose}>
      <div className={s.content} onClick={(e) => e.stopPropagation()}>
        <div className={s.header}>
          <h2>{props.title}</h2>
          <Button variant="ghost" onClick={props.onClose} aria-label="Close">&#x2715;</Button>
        </div>
        <div className={s.body}>{props.children}</div>
      </div>
    </div>
  );
}

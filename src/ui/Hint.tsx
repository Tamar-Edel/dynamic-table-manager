import type { ReactNode } from "react";

/** המטרה: טקסט עזר קטן ונגיש */
export function Hint(props: { children: ReactNode }) {
  return <div style={{ fontSize: 12, opacity: 0.75 }}>{props.children}</div>;
}
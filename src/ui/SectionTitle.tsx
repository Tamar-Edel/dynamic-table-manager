import type { ReactNode } from "react";

/** המטרה: כותרת אזור קטנה */
export function SectionTitle(props: { children: ReactNode }) {
  return <div style={{ fontWeight: 800, margin: "14px 0 8px" }}>{props.children}</div>;
}
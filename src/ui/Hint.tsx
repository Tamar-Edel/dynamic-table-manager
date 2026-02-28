// רכיב UI להצגת טקסט עזר קצר ומתחת לשדות/כותרות.
import type { ReactNode } from "react";
import s from "./Hint.module.css";

// Hint עוטף טקסט הסבר קטן לצורך הבהרת פעולות למשתמש.
export function Hint(props: { children: ReactNode }) {
  return <div className={s.hint}>{props.children}</div>;
}
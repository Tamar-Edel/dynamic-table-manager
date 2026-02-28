// רכיב UI להצגת כותרת מקטע עקבית בתוך טפסים ופאנלים.
import type { ReactNode } from "react";
import s from "./SectionTitle.module.css";

// SectionTitle מדגיש כותרות משנה בצורה אחידה ברחבי הממשק.
export function SectionTitle(props: { children: ReactNode }) {
  return <div className={s.title}>{props.children}</div>;
}
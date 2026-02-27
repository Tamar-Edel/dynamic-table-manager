import type { ButtonHTMLAttributes } from "react";

/** המטרה: כפתור אחיד בכל האפליקציה */
export function Button(props: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      style={{
        padding: "8px 12px",
        borderRadius: 10,
        border: "1px solid #ddd",
        background: "#fff",
        cursor: "pointer",
        fontWeight: 600,
      }}
    />
  );
}
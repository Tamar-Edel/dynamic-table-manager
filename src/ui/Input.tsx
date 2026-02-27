import type { InputHTMLAttributes } from "react";

/** המטרה: אינפוט אחיד */
export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={{
        padding: "8px 10px",
        borderRadius: 10,
        border: "1px solid #ddd",
        width: props.style?.width ?? "100%",
        ...props.style,
      }}
    />
  );
}
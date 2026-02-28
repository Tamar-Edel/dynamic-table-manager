import type { ButtonHTMLAttributes } from "react";
import styles from "./Button.module.css";

type ButtonVariant = "primary" | "secondary" | "ghost" | "accent";

export function Button({
  className,
  variant = "secondary",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  return (
    <button
      className={`${styles.btn} ${styles[variant]}${className ? ` ${className}` : ""}`}
      {...rest}
    />
  );
}

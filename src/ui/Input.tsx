// רכיב UI גנרי לשדות קלט מעוצבים עם תמיכה במאפייני input רגילים.
import type { InputHTMLAttributes } from "react";
import s from "./Input.module.css";

// Input מספק מראה אחיד לכל שדות הטופס באפליקציה.
export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={`${s.input}${className ? ` ${className}` : ""}`}
      {...rest}
    />
  );
}
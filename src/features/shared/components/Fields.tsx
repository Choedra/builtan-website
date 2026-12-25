"use client";

import { useId, useState, type ComponentProps, type ReactNode } from "react";
import s from "./Fields.module.css";

type Described = { label: string; error?: string; hint?: string; labelAside?: ReactNode };

function Shell({
  id,
  label,
  error,
  hint,
  labelAside,
  children,
}: Described & { id: string; children: ReactNode }) {
  return (
    <div className={s.field}>
      <div className={s.labelRow}>
        <label htmlFor={id} className={s.label}>
          {label}
        </label>
        {labelAside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} className={s.error}>
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className={s.hint}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

const describedBy = (id: string, error?: string, hint?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

export function TextField({ label, error, hint, labelAside, type = "text", ...props }: Described & ComponentProps<"input">) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <Shell id={id} label={label} error={error} hint={hint} labelAside={labelAside}>
      <div className={s.control}>
        <input
          id={id}
          type={isPassword && show ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={`${s.input} ${isPassword ? s.withToggle : ""}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className={s.toggle}
            onClick={() => setShow((v) => !v)}
            aria-label={show ? "Hide password" : "Show password"}
            aria-pressed={show}
          >
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </Shell>
  );
}

export function TextArea({ label, error, hint, labelAside, ...props }: Described & ComponentProps<"textarea">) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error} hint={hint} labelAside={labelAside}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${s.input} ${s.textarea}`}
        {...props}
      />
    </Shell>
  );
}

export function SelectField({
  label,
  error,
  hint,
  options,
  ...props
}: Described & ComponentProps<"select"> & { options: string[] }) {
  const id = useId();
  return (
    <Shell id={id} label={label} error={error} hint={hint}>
      <select
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={`${s.input} ${s.select}`}
        {...props}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </Shell>
  );
}

export function Checkbox({ children, ...props }: ComponentProps<"input"> & { children: ReactNode }) {
  const id = useId();
  return (
    <div className={s.check}>
      <input id={id} type="checkbox" className={s.box} {...props} />
      <label htmlFor={id}>{children}</label>
    </div>
  );
}

type ButtonProps = ComponentProps<"button"> & { variant?: "primary" | "gold" | "quiet" | "danger"; size?: "md" | "sm" };

export function Button({ variant = "primary", size = "md", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${s.button} ${s[variant]} ${size === "sm" ? s.sm : ""} ${className}`} {...props} />;
}

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

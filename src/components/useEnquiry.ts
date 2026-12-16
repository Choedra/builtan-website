"use client";

import { useEffect, useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "sent" | "error";

// Shared behaviour for the quote and contact forms: check in the browser, post, show errors or the sent message.
export function useEnquiry<E extends Record<string, string | undefined>>(
  endpoint: string,
  validate: (data: FormData) => E,
) {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<E>({} as E);
  const [dirty, setDirty] = useState(false);

  // Warn before leaving the page with a half-written enquiry.
  useEffect(() => {
    if (!dirty || status === "sent") return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [dirty, status]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const focusFirst = (found: object) =>
      form.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();

    const found = validate(data);
    setErrors(found);
    if (Object.keys(found).length) return focusFirst(found);

    setStatus("sending");
    try {
      const res = await fetch(endpoint, { method: "POST", body: data });
      if (res.status === 422) {
        const { errors: serverErrors } = (await res.json()) as { errors: E };
        setErrors(serverErrors);
        setStatus("idle");
        focusFirst(serverErrors);
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      setDirty(false);
    } catch {
      setStatus("error");
    }
  }

  // Props that tie an input to its label and error message.
  const field = (name: keyof E & string) => ({
    name,
    id: `f-${name}`,
    "aria-invalid": Boolean(errors[name]) || undefined,
    "aria-describedby": errors[name] ? `f-${name}-error` : undefined,
  });

  return {
    status,
    errors,
    field,
    onSubmit,
    onInput: () => setDirty(true),
    reset: () => {
      setErrors({} as E);
      setStatus("idle");
    },
  };
}

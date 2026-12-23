"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { routes } from "@/config/routes";
import { Button, TextField, isEmail } from "@/features/shared/components/Fields";
import { useRegister } from "../hooks/useRegister";
import { useSession } from "../hooks/useSession";
import s from "./SignInForm.module.css";

type Errors = Partial<Record<"name" | "email" | "password" | "confirm", string>>;

export const PASSWORD_HINT = "At least 10 characters, with a letter and a number.";
export const isStrong = (v: string) => v.length >= 10 && /[A-Za-z]/.test(v) && /\d/.test(v);

/** Customers create their own account here. Staff are added by an admin; the first admin is set up in the database. */
export function RegisterForm() {
  const router = useRouter();
  const { session } = useSession();
  const register = useRegister();
  const [errors, setErrors] = useState<Errors>({});

  useEffect(() => {
    if (session) router.replace(routes.dashboard.overview);
  }, [session, router]);

  const busy = register.isPending || !!session;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const phone = String(data.get("phone") ?? "").trim();
    const password = String(data.get("password") ?? "");
    const confirm = String(data.get("confirm") ?? "");

    const next: Errors = {};
    if (!name) next.name = "Enter your name.";
    if (!isEmail(email)) next.email = "Enter a valid email address.";
    if (!isStrong(password)) next.password = PASSWORD_HINT;
    if (confirm !== password) next.confirm = "The two passwords don’t match.";
    setErrors(next);
    register.reset();
    if (Object.keys(next).length) {
      event.currentTarget.querySelector<HTMLInputElement>("[aria-invalid=true]")?.focus();
      return;
    }
    register.mutate({ name, email, phone, password });
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={busy} className={s.form}>
      <TextField label="Full name" name="name" autoComplete="name" error={errors.name} />
      <TextField label="Email" name="email" type="email" autoComplete="email" spellCheck={false} error={errors.email} />
      <TextField label="Phone (optional)" name="phone" type="tel" autoComplete="tel" />
      <TextField label="Password" name="password" type="password" autoComplete="new-password" hint={PASSWORD_HINT} error={errors.password} />
      <TextField label="Confirm password" name="confirm" type="password" autoComplete="new-password" error={errors.confirm} />

      {register.error && (
        <p role="alert" className={s.alert}>
          {register.error.message}
        </p>
      )}

      <Button type="submit" disabled={busy} className={s.submit}>
        {session ? "Opening your account…" : register.isPending ? "Creating your account…" : "Create account"}
      </Button>
      <p className={s.help}>
        Already have an account? <Link href={routes.signIn}>Sign in</Link>
      </p>
    </form>
  );
}

"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { routes } from "@/config/routes";
import { Button, Checkbox, TextField, isEmail } from "@/features/shared/components/Fields";
import { useSession } from "../hooks/useSession";
import { useSignIn } from "../hooks/useSignIn";
import type { SignInInput } from "../types/auth";
import s from "./SignInForm.module.css";

type FieldErrors = Partial<Record<"email" | "password", string>>;

function readCredentials(form: HTMLFormElement): SignInInput {
  const data = new FormData(form);
  return {
    email: String(data.get("email") ?? "").trim(),
    password: String(data.get("password") ?? ""),
    rememberMe: data.get("remember") === "on",
  };
}

function validate({ email, password }: SignInInput): FieldErrors {
  const errors: FieldErrors = {};
  if (!isEmail(email)) errors.email = "Enter the email address you sign in with.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

/** Only ever send people back inside the dashboard. */
function useRedirectTo() {
  const next = useSearchParams().get("callbackURL");
  return next?.startsWith(routes.dashboard.overview) ? next : routes.dashboard.overview;
}

export function SignInForm() {
  const router = useRouter();
  const redirectTo = useRedirectTo();
  const { session } = useSession();
  const signIn = useSignIn();
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  // Signed in (already, or just now): on the way to the dashboard.
  const leaving = !!session;

  useEffect(() => {
    if (!session) return;
    // New staff must replace their emailed temporary password before anything else.
    router.replace(session.mustChangePassword ? routes.changePassword : redirectTo);
  }, [session, redirectTo, router]);

  const busy = signIn.isPending || leaving;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;

    const credentials = readCredentials(event.currentTarget);
    const errors = validate(credentials);
    setFieldErrors(errors);
    signIn.reset();
    if (Object.keys(errors).length > 0) {
      event.currentTarget.querySelector<HTMLInputElement>("[aria-invalid=true]")?.focus();
      return;
    }

    signIn.mutate(credentials);
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={busy} className={s.form}>
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="username"
        spellCheck={false}
        error={fieldErrors.email}
      />
      <TextField
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        error={fieldErrors.password}
      />
      <Checkbox name="remember" defaultChecked>
        Keep me signed in on this device
      </Checkbox>

      {signIn.error && (
        <p role="alert" className={s.alert}>
          {signIn.error.message || "Sign-in didn’t work. Check your connection and try again."}
        </p>
      )}

      <Button type="submit" disabled={busy} className={s.submit}>
        {leaving ? "Opening your dashboard…" : signIn.isPending ? "Signing in…" : "Sign in"}
      </Button>

      <p className={s.help}>
        New customer? <Link href={routes.register}>Create an account</Link>. Forgot your password? Ask Builtan Home to
        reset it for you.
      </p>
    </form>
  );
}

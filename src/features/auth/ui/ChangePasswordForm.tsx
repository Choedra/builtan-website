"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { routes } from "@/config/routes";
import { Button, TextField } from "@/features/shared/components/Fields";
import { useChangePassword } from "../hooks/useChangePassword";
import { useSession } from "../hooks/useSession";
import { PASSWORD_HINT, isStrong } from "./RegisterForm";
import s from "./SignInForm.module.css";

type Errors = Partial<Record<"current" | "next" | "confirm", string>>;

export function ChangePasswordForm() {
  const router = useRouter();
  const { session, isPending } = useSession();
  const change = useChangePassword();
  const [errors, setErrors] = useState<Errors>({});
  const forced = !!session?.mustChangePassword;

  // Not signed in: the sign-in page first.
  useEffect(() => {
    if (!isPending && !session) router.replace(routes.signIn);
  }, [isPending, session, router]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (change.isPending) return;
    const data = new FormData(event.currentTarget);
    const current = String(data.get("current") ?? "");
    const next = String(data.get("next") ?? "");
    const confirm = String(data.get("confirm") ?? "");

    const problems: Errors = {};
    if (!current) problems.current = forced ? "Enter the temporary password from your email." : "Enter your current password.";
    if (!isStrong(next)) problems.next = PASSWORD_HINT;
    else if (next === current) problems.next = "Choose a password you haven’t used just now.";
    if (confirm !== next) problems.confirm = "The two passwords don’t match.";
    setErrors(problems);
    change.reset();
    if (Object.keys(problems).length) {
      event.currentTarget.querySelector<HTMLInputElement>("[aria-invalid=true]")?.focus();
      return;
    }
    change.mutate(
      { currentPassword: current, newPassword: next },
      { onSuccess: () => setTimeout(() => router.replace(routes.dashboard.overview), 1200) },
    );
  }

  if (!session) return <div style={{ minHeight: 320 }} role="status">Checking your sign-in…</div>;

  return (
    <form onSubmit={handleSubmit} noValidate aria-busy={change.isPending} className={s.form}>
      <TextField
        label={forced ? "Temporary password" : "Current password"}
        name="current"
        type="password"
        autoComplete="current-password"
        error={errors.current}
      />
      <TextField label="New password" name="next" type="password" autoComplete="new-password" hint={PASSWORD_HINT} error={errors.next} />
      <TextField label="Confirm new password" name="confirm" type="password" autoComplete="new-password" error={errors.confirm} />

      {change.isSuccess && (
        <p role="status" className={s.success}>
          ✓ Password changed. Taking you to your dashboard…
        </p>
      )}
      {change.error && (
        <p role="alert" className={s.alert}>
          {change.error.message}
        </p>
      )}

      <Button type="submit" disabled={change.isPending || change.isSuccess} className={s.submit}>
        {change.isPending ? "Saving…" : change.isSuccess ? "Saved" : "Save new password"}
      </Button>
    </form>
  );
}

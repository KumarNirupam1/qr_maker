"use client";

import { useId, useState, useTransition, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LockKeyhole } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const router = useRouter();
  const emailId = useId();
  const passwordId = useId();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [isNavigating, startTransition] = useTransition();
  const busy = submitting || isNavigating;
  const ownerMismatch = searchParams.get("error") === "owner-mismatch";
  const errorMessage =
    error ??
    (ownerMismatch && !busy
      ? "Signed in, but this email is not the configured owner. Check that ADMIN_EMAIL matches this email."
      : null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setSubmitting(true);

    try {
      const response = await fetch("/api/auth/sign-in/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe: true,
        }),
      });

      if (response.ok) {
        startTransition(() => {
          router.replace("/admin");
        });
        return;
      }

      if (response.status === 429) {
        setError("Too many sign-in attempts. Wait a minute and try again.");
      } else {
        setError("Unable to sign in. Check your email and password.");
      }
    } catch {
      setError("Unable to reach the admin service. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid w-full max-w-sm gap-5 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-col gap-2">
        <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <LockKeyhole className="size-5" aria-hidden="true" />
        </span>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Owner sign in
        </h1>
        <p className="text-sm leading-relaxed text-muted-foreground">
          Private QR Studio console. Accounts are provisioned from the server
          CLI; there is no public sign-up.
        </p>
      </div>

      {errorMessage ? (
        <p
          role="alert"
          className="rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
        >
          {errorMessage}
        </p>
      ) : null}

      <div className="grid gap-2">
        <label htmlFor={emailId} className="text-sm font-medium">
          Owner email
        </label>
        <Input
          id={emailId}
          name="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={busy}
          className="h-10"
        />
      </div>

      <div className="grid gap-2">
        <label htmlFor={passwordId} className="text-sm font-medium">
          Password
        </label>
        <Input
          id={passwordId}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          minLength={12}
          maxLength={128}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          disabled={busy}
          className="h-10"
        />
      </div>

      <Button type="submit" size="lg" disabled={busy} className="h-10 w-full">
        {busy ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Customer QR codes, uploaded logos, and payloads never enter this
        console.
      </p>
    </form>
  );
}

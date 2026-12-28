"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  LockKeyhole,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { apiRequest, ApiError } from "@/lib/api";

export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!token) {
      setError("This reset link is invalid. Please request a new one.");
      return;
    }
    if (password.length < 12 || password.length > 128) {
      setError("Password must be between 12 and 128 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await apiRequest("/v1/auth/password/reset", { method: "POST", body: JSON.stringify({ token, password }) });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 400
        ? "This reset link is invalid or expired. Please request a new one."
        : "Unable to reset your password. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const inputClass =
    "h-11 w-full rounded-md border-input bg-background px-3.5 pr-11 text-sm text-foreground placeholder:text-muted-foreground shadow-none transition-colors duration-150 hover:border-ring focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 sm:h-12";

  return (
    <Card className="w-full rounded-xl border border-border bg-card py-0 shadow-none">
      <CardContent className="p-6 sm:p-8">
        <Link
          href="/sign-in"
          className="mb-9 inline-flex w-fit items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5 shrink-0" />
          Back to sign in
        </Link>

        {!submitted ? (
          <>
            <div className="mx-auto mb-7 flex size-11 items-center justify-center rounded-xl border border-[#7D57EF]/15 bg-[#7D57EF]/6 text-[#7D57EF] transition-colors duration-200 dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/6 dark:text-[#B4A0FF]">
              <LockKeyhole className="size-4.5" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[36px]">
                Reset your password
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-sm leading-6 text-muted-foreground">
                Choose a new password for your Nixora account. Make sure it is
                strong and secure.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-xs font-medium text-foreground"
                >
                  New password
                </Label>

                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Enter new password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    required
                    minLength={12}
                    maxLength={128}
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>

                <p className="text-[11px] leading-5 text-muted-foreground">
                  Must be between 12 and 128 characters.
                </p>
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="confirmPassword"
                  className="text-xs font-medium text-foreground"
                >
                  Confirm new password
                </Label>

                <div className="relative">
                  <Input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    required
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              {error && (
                <p className="text-xs leading-5 text-red-500 dark:text-red-400">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="btn-primary h-11 w-full cursor-pointer sm:h-12"
              >
                {loading ? "Resetting…" : "Reset password"}
              </Button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <div className="mx-auto mb-7 flex size-11 items-center justify-center rounded-xl bg-background text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="size-5" strokeWidth={1.8} />
            </div>

            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7D57EF] dark:text-[#B4A0FF]">
              Password updated
            </p>

            <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[36px]">
              You’re all set
            </h1>

            <p className="mx-auto mt-3 max-w-97.5 text-sm leading-6 text-muted-foreground">
              Your password has been reset. You can now sign in using your new
              password.
            </p>

            <Link
              href="/sign-in"
              className="btn-primary mt-8 flex h-11 w-full items-center justify-center rounded-md text-sm sm:h-12"
            >
              Continue to sign in
            </Link>
          </div>
        )}

        <div className="mt-7 border-t border-border pt-5">
          <p className="text-center text-[11px] text-muted-foreground">
            © 2026 Nixora · Privacy · Terms
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

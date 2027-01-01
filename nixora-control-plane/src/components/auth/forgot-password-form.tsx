"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/api";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);
    try {
      await apiRequest("/v1/auth/password/forgot", { method: "POST", body: JSON.stringify({ email: email.trim() }) });
      setSubmitted(true);
    } catch {
      setError("Unable to send your request. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="w-full rounded-xl border border-border bg-card py-0 shadow-none">
      <CardContent className="p-6 sm:p-8">
        <Link
          href="/sign-in"
          className="mb-9 inline-flex w-fit items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>

        {!submitted ? (
          <>
            <div className="mx-auto mb-7 flex size-11 items-center justify-center rounded-xl border border-[#7D57EF]/15 bg-[#7D57EF]/6 text-[#7D57EF] transition-colors duration-200 dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/6 dark:text-[#B4A0FF]">
              <Mail className="size-4.5" strokeWidth={1.8} />
            </div>

            <div>
              <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[36px]">
                Forgot your password?
              </h1>

              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Enter the email address associated with your account. We&apos;ll send
                you a link to reset your password.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-xs font-medium text-foreground"
                >
                  Email address
                </Label>

                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                  className="h-11 rounded-md border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground shadow-none transition-colors duration-150 hover:border-ring focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
                />
              </div>

              {error && (
                <p className="text-xs text-red-500 dark:text-red-400">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={loading}
                className="btn-primary h-11 w-full cursor-pointer"
              >
                {loading ? "Sending…" : "Send reset link"}
              </Button>
            </form>
          </>
        ) : (
          <div>
            <div className="mb-7 flex size-11 items-center justify-center rounded-xl bg-background text-[#7D57EF] dark:text-[#B4A0FF]">
              <CheckCircle2 className="size-5" strokeWidth={1.8} />
            </div>

            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7D57EF] dark:text-[#B4A0FF]">
              Check your email
            </p>

            <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[36px]">
              Check your inbox
            </h1>

            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              If an account exists for{" "}
              <span className="font-medium text-foreground">{email}</span>,
              you&apos;ll receive a password reset link shortly.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => setSubmitted(false)}
              className="mt-8 h-10 border-border bg-transparent text-sm text-foreground hover:bg-accent hover:text-foreground"
            >
              Try another email
            </Button>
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

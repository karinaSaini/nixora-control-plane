"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Mail } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    // Password reset API will be connected here.
    setSubmitted(true);
  }

  return (
    <Card className="w-full">
      <CardContent className="p-6 sm:p-8">
        <Link
          href="/sign-in"
          className="mb-9 inline-flex w-fit items-center gap-2 text-xs font-medium text-[#92929B] transition-colors hover:text-white"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>

        {!submitted ? (
          <>
            <div className="mx-auto mb-7 flex size-11 items-center justify-center rounded-xl bg-[#000000] text-[#B4A0FF]">
              {" "}
              <Mail className="size-5" strokeWidth={1.8} />
            </div>

            <div>
              <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-[#EDEDED] sm:text-[36px]">
                Forgot your password?
              </h1>

              <p className="mt-2 text-sm leading-6 text-[#A1A1A1]">
                Enter the email address associated with your account. We’ll send
                you a link to reset your password.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="email"
                  className="text-xs font-medium text-[#EDEDED]"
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
                  className="h-11 rounded-md border-[#29292F] bg-[#101012] px-3.5 text-sm text-[#F4F4F5] placeholder:text-[#66666F] focus-visible:border-[#A78BFA] focus-visible:ring-[#A78BFA]/20"
                />
              </div>

              {error && <p className="text-xs text-red-400">{error}</p>}

              <Button
                type="submit"
                className="btn-primary h-11 w-full cursor-pointer text-sm text-black"
              >
                Send reset link
              </Button>
            </form>
          </>
        ) : (
          <div>
            <div className="mb-7 flex size-11 items-center justify-center rounded-xl bg-[#141218] text-[#B4A0FF]">
              <CheckCircle2 className="size-5" strokeWidth={1.8} />
            </div>

            <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B4A0FF]">
              Check your email
            </p>

            <h1 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-[#EDEDED] sm:text-[36px]">
              Check your inbox
            </h1>

            <p className="mt-3 text-sm leading-6 text-[#A1A1A1]">
              If an account exists for{" "}
              <span className="font-medium text-[#E4E4E7]">{email}</span>,
              you’ll receive a password reset link shortly.
            </p>

            <Button
              type="button"
              variant="outline"
              onClick={() => setSubmitted(false)}
              className="mt-8 h-10 border-[#29292F] bg-transparent text-sm text-[#E4E4E7] hover:bg-[#191919] hover:text-white"
            >
              Try another email
            </Button>
          </div>
        )}

        <div className="mt-7 border-t border-[#29292F] pt-5">
          <p className="text-center text-[11px] text-[#85858F]">
            © 2026 Nixora · Privacy · Terms
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

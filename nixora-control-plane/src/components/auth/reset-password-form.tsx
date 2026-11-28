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

export function ResetPasswordForm() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Password reset API will be connected here.
    setSubmitted(true);
  }

  const inputClass =
    "h-11 w-full rounded-md border-[#29292F] bg-[#101012] px-3.5 pr-11 text-sm text-[#F4F4F5] placeholder:text-[#66666F] focus-visible:border-[#A78BFA] focus-visible:ring-[#A78BFA]/20 sm:h-12";

  return (
    <Card className="w-full ">
      <CardContent className="p-5 sm:p-7 md:p-8 lg:p-9">
        <Link
          href="/sign-in"
          className="mb-7 inline-flex w-fit items-center gap-2 text-xs font-medium text-[#92929B] transition-colors hover:text-white sm:mb-9 sm:text-sm"
        >
          <ArrowLeft className="size-3.5 shrink-0" />
          Back to sign in
        </Link>

        {!submitted ? (
          <>
            {/* Lock Icon */}
            <div className="mx-auto mb-5 flex size-10 items-center justify-center rounded-xl bg-[#000000] text-[#B4A0FF] sm:mb-7 sm:size-12">
              <LockKeyhole className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>
            {/* Heading */}
            <div className="text-center">
              <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
                Reset your password
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                Choose a new password for your Nixora account. Make sure it is
                strong and secure.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="mt-7 space-y-5 sm:mt-9">
              {/* New Password */}
              <div className="space-y-2">
                <Label
                  htmlFor="password"
                  className="text-xs font-medium text-[#EDEDED] sm:text-sm"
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
                    minLength={8}
                    className={inputClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#85858F] transition-colors hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>

                <p className="text-[11px] leading-5 text-[#777780]">
                  Must be at least 8 characters.
                </p>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label
                  htmlFor="confirmPassword"
                  className="text-xs font-medium text-[#EDEDED] sm:text-sm"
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
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#85858F] transition-colors hover:text-white"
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
                <p className="text-xs leading-5 text-red-400 sm:text-sm">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                className="btn-primary h-11 w-full cursor-pointer text-sm text-black sm:h-12 sm:text-[15px]"
              >
                Reset password
              </Button>
            </form>
          </>
        ) : (
          <div className="text-center">
            {/* Success Icon */}
            <div className="mx-auto mb-5 flex size-10 items-center justify-center text-emerald-400 sm:mb-7 sm:size-12">
              <CheckCircle2 className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>

            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#B4A0FF] sm:mb-3 sm:text-xs">
              Password updated
            </p>

            <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
              You’re all set
            </h1>

            <p className="mx-auto mt-3 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:text-sm sm:leading-6">
              Your password has been reset. You can now sign in using your new
              password.
            </p>

            <Link
              href="/sign-in"
              className="btn-primary mt-7 flex h-11 w-full items-center justify-center rounded-md text-sm text-black sm:mt-8 sm:h-12"
            >
              Continue to sign in
            </Link>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 border-t border-[#29292F] pt-4 sm:mt-8 sm:pt-5">
          <p className="text-center text-[10px] leading-5 text-[#85858F] sm:text-[11px]">
            © 2026 Nixora · Privacy · Terms
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

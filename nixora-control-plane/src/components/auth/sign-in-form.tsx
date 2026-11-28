"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Eye, EyeOff, AlertCircle, ArrowRight, Info } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function SignInForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");

    // Backend authentication will be connected here.
    setError("Sign-in authentication is not connected yet.");
  }

  return (
    <Card className="w-full  ">
      <CardContent className="p-6 sm:p-8">
        {/* Heading */}
        <h2 className="text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-[#EDEDED] sm:text-[36px]">
          Welcome back
        </h2>

        <p className="mt-2 text-sm leading-6 text-[#A1A1A1]">
          Sign in to your Nixora workspace.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {/* Email */}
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
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="h-11 rounded-md border-[#29292F] bg-[#101012] px-3.5 text-sm text-[#F4F4F5] placeholder:text-[#A1A1A1] focus-visible:border-[#A78BFA] focus-visible:ring-[#A78BFA]/20"
            />
          </div>

          {/* Password */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3">
              <Label
                htmlFor="password"
                className="text-xs font-medium text-[#EDEDED]"
              >
                Password
              </Label>

              <Link
                href="/forgot-password"
                className="text-xs text-[#B4A0FF] transition-colors hover:text-white"
              >
                Forgot password?
              </Link>
            </div>

            <div className="relative">
              <Input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="h-11 rounded-md border-[#333333] bg-[#101012] px-3.5 pr-11 text-sm text-[#F4F4F5] placeholder:text-[#A1A1A1] focus-visible:border-[#A78BFA] focus-visible:ring-[#A78BFA]/20"
              />

              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-3 flex items-center text-[#92929B] transition-colors hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="size-4" />
                ) : (
                  <Eye className="size-4" />
                )}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <Alert
              variant="destructive"
              className="border-[#7F1D1D]/40 bg-[#2A1111] text-[#F87171]"
            >
              <AlertCircle className="size-4" />
              <AlertDescription className="text-xs leading-5">
                {error}
              </AlertDescription>
            </Alert>
          )}

          {/* Submit */}
          <Button
            type="submit"
            className="btn-primary cursor-pointer h-11 w-full  text-sm  text-black "
          >
            Sign in
          </Button>
        </form>

        {/* Verify Email */}
        <div className="mt-5 flex items-center justify-between gap-3 text-xs">
          <span className="text-[#A1A1A1]">Need to verify your email?</span>

          <Link
            href="/verify-email"
            className="shrink-0 font-medium text-[#B4A0FF] transition-colors hover:text-white"
          >
            Verify email
          </Link>
        </div>

        {/* Create Account */}
        <div className="mt-6 border-t border-[#29292F] pt-5">
          <p className="text-xs text-[#A1A1A1]">
            New to Nixora?{" "}
            <Link
              href="/create-account"
              className="inline-flex items-center gap-1 font-medium text-[#E4E4E7] transition-colors hover:text-white"
            >
              Create an account
              <ArrowRight className="size-3.5" strokeWidth={1.8} />
            </Link>
          </p>
        </div>

        {/* CLI Information */}
        <div className="mt-7 rounded-lg border border-white/[0.07] bg-[#191919] p-4">
          <p className="flex items-center gap-2 text-xs font-medium text-[#E4E4E7]">
            <Info
              className="size-4 shrink-0 text-[#D4D4D4]"
              strokeWidth={1.8}
            />
            Signing in from the CLI?
          </p>

          <p className="mt-2 pl-6 text-xs leading-5 text-[#D4D4D4]">
            Device authorization is a separate flow. Open the link provided by
            your CLI to authorize a device.
          </p>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-[11px] text-[#85858F]">
          © 2026 Nixora · Privacy · Terms
        </p>
      </CardContent>
    </Card>
  );
}

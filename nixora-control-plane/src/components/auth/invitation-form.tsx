"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Info, Mail, ShieldCheck, Clock3, ArrowLeft } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type InvitationState = "available" | "unavailable";

interface InvitationFormProps {
  initialState?: InvitationState;
  invitationToken: string;
}

export function InvitationForm({
  initialState = "available",
  invitationToken,
}: InvitationFormProps) {
  const [status] = useState<InvitationState>(initialState);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Actual invitation acceptance will be connected to the backend.
  }

  return (
    <Card className="w-full ">
      <CardContent className="p-5 sm:p-7 md:p-8 lg:p-9">
        <Link
          href="/sign-in"
          className="mb-7 inline-flex items-center gap-2 text-xs font-medium text-[#92929B] transition-colors hover:text-white sm:mb-9 sm:text-sm"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>

        {status === "available" ? (
          <>
            <div className="mx-auto mb-5 flex size-10 items-center justify-center rounded-xl bg-[#141218] text-[#B4A0FF] sm:mb-7 sm:size-12">
              <Mail className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>

            <div className="text-center">
              <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
                You&apos;re invited
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                You&apos;ve been invited to join Meridian Engineering. Review
                your invitation details below to continue.
              </p>
            </div>

            <div className="mt-7 space-y-4 rounded-lg border border-[#29292F] bg-[#101012] p-4 sm:mt-9 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#141218] text-[#B4A0FF]">
                  <Mail className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[#85858F] sm:text-sm">
                    Invited email
                  </p>
                  <p className="mt-1 break-all text-sm font-medium text-[#E4E4E7] sm:text-[15px]">
                    sam@meridian.dev
                  </p>
                </div>
              </div>

              <div className="h-px bg-[#29292F]" />

              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#141218] text-[#B4A0FF]">
                  <ShieldCheck className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[#85858F] sm:text-sm">
                    Assigned role
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#E4E4E7] sm:text-[15px]">
                    Developer
                  </p>
                </div>
              </div>

              <div className="h-px bg-[#29292F]" />

              <div className="flex items-start gap-3">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#141218] text-[#B4A0FF]">
                  <Clock3 className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-[#85858F] sm:text-sm">
                    Invitation expires
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#E4E4E7] sm:text-[15px]">
                    Nov 4, 2026 · 12:00 UTC
                  </p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 sm:mt-8">
              <div className="space-y-2">
                <Label
                  htmlFor="invitationToken"
                  className="text-xs font-medium text-[#D4D4D8] sm:text-sm"
                >
                  Invitation token
                </Label>

                <Input
                  id="invitationToken"
                  name="invitationToken"
                  type="password"
                  value={invitationToken}
                  readOnly
                  required
                  className="h-11 rounded-md border-[#29292F] bg-[#101012] px-3.5 text-sm text-[#F4F4F5] focus-visible:border-[#A78BFA] focus-visible:ring-[#A78BFA]/20 sm:h-12"
                />
              </div>

              <Button
                type="submit"
                className="btn-primary mt-5 h-11 w-full text-sm text-black sm:mt-6 sm:h-12 sm:text-[15px] cursor-pointer"
              >
                Accept invitation
              </Button>
            </form>

            <p className="mt-6 text-center text-xs leading-6 text-[#85858F] sm:mt-7 sm:text-sm">
              No account?{" "}
              <Link
                href={`/create-account?flow=invitation&token=${encodeURIComponent(invitationToken)}`}
                className="font-medium text-[#B4A0FF] transition-colors hover:text-white"
              >
                Create an account
              </Link>{" "}
              using this invitation and the matching email.
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto mb-5 flex size-10 items-center justify-center rounded-xl bg-[#241A08] text-[#F5A524] sm:mb-7 sm:size-12">
              <Info className="size-6 sm:size-7" strokeWidth={1.7} />
            </div>

            <div className="text-center">
              <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.035em] text-[#EDEDED] sm:text-[30px] md:text-[32px] lg:text-[36px]">
                Invitation unavailable
              </h1>

              <p className="mx-auto mt-2 max-w-97.5 text-[13px] leading-[1.7] text-[#A1A1A1] sm:mt-3 sm:text-sm sm:leading-6">
                This invitation may have expired or already been used. Sign in
                or ask your inviter for a new invitation.
              </p>
            </div>

            <Link
              href="/sign-in"
              className="btn-primary mt-7 flex h-11 w-full items-center justify-center rounded-md text-sm text-black sm:mt-9 sm:h-12 sm:text-[15px]"
            >
              Back to sign in
            </Link>
          </>
        )}

        <div className="mt-7 border-t border-[#29292F] pt-4 sm:mt-8 sm:pt-5">
          <p className="text-center text-[10px] leading-5 text-[#85858F] sm:text-[11px]">
            © 2026 Nixora · Privacy · Terms
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

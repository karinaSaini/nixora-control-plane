"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, CheckCircle2, Mail, Users } from "lucide-react";

import { ApiError, apiRequest } from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";

export function InviteMemberForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("developer");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [alreadyMember, setAlreadyMember] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");
    setSuccess("");
    setAlreadyMember(false);

    const organizationId = sessionStorage.getItem("active_organization_id");

    if (!organizationId) {
      setError("Active organization not found. Please sign in again and try.");
      return;
    }

    const invitationEmail = email.trim();

    if (!invitationEmail) {
      setError("Please enter an email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      await apiRequest(
        `/v1/organizations/${encodeURIComponent(organizationId)}/invitations`,
        {
          method: "POST",
          body: JSON.stringify({
            email: invitationEmail,
            role,
          }),
        },
      );

      setSuccess(invitationEmail);
      setEmail("");
    } catch (err) {
      console.error("Invitation API error:", err);

      if (
        err instanceof ApiError &&
        err.code === "USER_ALREADY_ORGANIZATION_MEMBER"
      ) {
        setAlreadyMember(true);
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to send invitation. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Card
      data-onboarding="organization-invite"
      className="h-full overflow-hidden rounded-xl border-border bg-card shadow-none"
    >
      <CardContent className="space-y-5 p-5 sm:p-6">
        {/* Header */}
        <div className="flex min-h-10 items-center gap-3.5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50">
            <Users className="size-5 text-muted-foreground" />
          </div>

          <h3 className="text-lg font-semibold tracking-tight text-card-foreground">
            Invite a teammate
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Invitation fields */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(180px,0.55fr)] sm:gap-4">
            <div className="min-w-0 space-y-2.5">
              <Label
                htmlFor="invite-email"
                className="text-xs font-semibold text-card-foreground"
              >
                Email address
              </Label>

              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="invite-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="sam@meridian.dev"
                  className="h-11 rounded-lg border-border bg-background pl-10 text-sm shadow-none transition-colors focus-visible:border-ring"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="min-w-0 space-y-2.5">
              <Label
                htmlFor="invite-role"
                className="text-xs font-semibold text-card-foreground"
              >
                Role
              </Label>

              <Select
                value={role}
                onValueChange={(value) => {
                  if (value) setRole(value);
                }}
                disabled={isSubmitting}
              >
                <SelectTrigger
                  id="invite-role"
                  className="h-11 w-full rounded-lg border-border bg-background shadow-none cursor-pointer"
                >
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>

                <SelectContent
                  side="bottom"
                  align="start"
                  sideOffset={6}
                  className="rounded-lg border-border p-1.5"
                >
                  <SelectItem
                    value="admin"
                    className="my-2 cursor-pointer rounded-md py-2.5"
                  >
                    admin
                  </SelectItem>

                  <SelectItem
                    value="developer"
                    className="my-2 cursor-pointer rounded-md py-2.5"
                  >
                    developer
                  </SelectItem>

                  <SelectItem
                    value="viewer"
                    className="my-2 cursor-pointer rounded-md py-2.5"
                  >
                    viewer
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Role information */}
          <div className="rounded-xl border border-border bg-muted/30 p-4">
            <p className="text-xs leading-5 text-muted-foreground">
              Admin manages the organization. Developer manages workloads and
              deployments. Viewer has read-only access where permitted.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-destructive/20 bg-destructive/4 p-4"
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
              <p className="text-sm leading-5 text-destructive">{error}</p>
            </div>
          )}

          {/* Already a member */}
          {alreadyMember && (
            <div
              role="alert"
              aria-live="polite"
              className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/4 p-4"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-amber-500/10">
                <AlertCircle className="size-4.5 text-amber-500" />
              </div>

              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-card-foreground">
                  Already a member
                </p>

                <p className="text-sm leading-5 text-muted-foreground">
                  This user is already a member of your organization. No
                  invitation is needed.
                </p>
              </div>
            </div>
          )}

          {/* Success */}
          {success && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/4 p-4"
            >
              <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10">
                <CheckCircle2 className="size-4.5 text-emerald-500" />
              </div>

              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-card-foreground">
                  Invitation sent successfully
                </p>

                <p className="break-all text-sm leading-5 text-muted-foreground">
                  An invitation has been sent to {success}. They&apos;ll be able
                  to join your organization after accepting it.
                </p>
              </div>
            </div>
          )}

          {/* Footer action */}
          <div className="flex justify-end pt-5">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full cursor-pointer rounded-lg px-6 btn-primary sm:w-auto"
            >
              {isSubmitting ? "Sending..." : "Send invitation"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

"use client";

import { useState, type FormEvent } from "react";

import { apiRequest } from "@/lib/api";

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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function InviteMemberForm() {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("developer");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) return;

    setError("");
    setSuccess("");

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

      setSuccess(`Invitation sent successfully to ${invitationEmail}.`);
      setEmail("");
    } catch (err) {
      console.error("Invitation API error:", err);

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
    <Card className="h-full overflow-hidden rounded-xl border-border bg-card shadow-none">
      <CardHeader className="px-5 py-5 sm:px-6">
        <CardTitle className="text-lg font-semibold tracking-tight text-card-foreground">
          Invite a teammate
        </CardTitle>
      </CardHeader>

      <CardContent className="p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(180px,0.55fr)] sm:items-start">
            <div className="min-w-0 space-y-2">
              <Label htmlFor="invite-email">Email address</Label>

              <Input
                id="invite-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="sam@meridian.dev"
                className="h-11"
                disabled={isSubmitting}
              />
            </div>

            <div className="min-w-0 space-y-2">
              <Label htmlFor="invite-role">Role</Label>

              <Select
                value={role}
                onValueChange={(value) => {
                  if (value) setRole(value);
                }}
                disabled={isSubmitting}
              >
                <SelectTrigger id="invite-role" className="h-11 w-full">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>

                <SelectContent
                  side="bottom"
                  align="start"
                  sideOffset={6}
                  className="rounded-lg p-2"
                >
                  <SelectItem
                    value="admin"
                    className="my-1.5 cursor-pointer rounded-sm"
                  >
                    admin
                  </SelectItem>

                  <SelectItem
                    value="developer"
                    className="my-1.5 cursor-pointer rounded-sm"
                  >
                    developer
                  </SelectItem>

                  <SelectItem
                    value="viewer"
                    className="my-1.5 cursor-pointer rounded-sm"
                  >
                    viewer
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <p className="max-w-3xl text-xs leading-5 text-muted-foreground">
            Admin manages the organization. Developer manages workloads and
            deployments. Viewer has read-only access where permitted.
          </p>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          {success && (
            <p role="status" className="text-sm text-green-600">
              {success}
            </p>
          )}

          <div className="flex justify-end pt-5">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="h-11 w-full cursor-pointer btn-primary sm:w-auto"
            >
              {isSubmitting ? "Sending..." : "Send invitation"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

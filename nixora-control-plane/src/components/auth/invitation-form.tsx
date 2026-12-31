"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Info,
  Mail,
  ShieldCheck,
  Clock3,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

import { apiRequest, ApiError } from "@/lib/api";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

type InvitationState = "available" | "unavailable";

interface InvitationFormProps {
  initialState?: InvitationState;
  queryToken: string;
  pathToken: string;
}

const INVITATION_TOKEN_STORAGE_KEY = "nixora_invitation_token";

// The invitation email currently links to /invitation/test-token, so this
// path segment is a placeholder and not a real token.
const PLACEHOLDER_PATH_TOKEN = "test-token";

function subscribeToNothing() {
  return () => {};
}

function readStoredInvitationToken() {
  return sessionStorage.getItem(INVITATION_TOKEN_STORAGE_KEY) ?? "";
}

function readServerInvitationToken() {
  return "";
}

interface AcceptInvitationResponse {
  data: {
    organization: {
      id: string;
      name: string;
      role: string;
    };
  };
}

interface AcceptedInvitation {
  organizationName: string;
  role: string;
}

export function InvitationForm({
  initialState = "available",
  queryToken,
  pathToken,
}: InvitationFormProps) {
  const router = useRouter();
  const storedToken = useSyncExternalStore(
    subscribeToNothing,
    readStoredInvitationToken,
    readServerInvitationToken,
  );

  // The query param wins. After the first visit it is removed from the URL,
  // so a reload reads the copy kept in sessionStorage.
  const invitationToken =
    queryToken ||
    storedToken ||
    (pathToken === PLACEHOLDER_PATH_TOKEN ? "" : pathToken);

  useEffect(() => {
    if (!queryToken) return;

    sessionStorage.setItem(INVITATION_TOKEN_STORAGE_KEY, queryToken);
    window.history.replaceState(null, "", window.location.pathname);
  }, [queryToken]);

  const [status] = useState<InvitationState>(initialState);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [acceptedInvitation, setAcceptedInvitation] =
    useState<AcceptedInvitation | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!invitationToken.trim() || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const response = await apiRequest<AcceptInvitationResponse>(
        "/v1/auth/invitations/accept",
        {
          method: "POST",
          body: JSON.stringify({
            invitation_token: invitationToken.trim(),
          }),
        },
      );

      const organization = response.data?.organization;

      if (!organization?.name || !organization?.role) {
        throw new Error(
          "The invitation response did not include organization details.",
        );
      }

      sessionStorage.removeItem(INVITATION_TOKEN_STORAGE_KEY);

      setAcceptedInvitation({
        organizationName: organization.name,
        role: organization.role,
      });
    } catch (error) {
      if (
        error instanceof ApiError &&
        error.code === "INVITATION_SIGNUP_REQUIRED"
      ) {
        // No account exists for the invited email yet. The backend accepts
        // the invitation as part of /v1/auth/signup, so send the user to
        // create an account with this token. That page removes the token
        // from the URL when it loads.
        router.push(createAccountHref);
        return;
      }

      if (error instanceof ApiError) {
        const errorMessages: Record<string, string> = {
          INVITATION_NOT_FOUND:
            "This invitation link is invalid. Please check the link or ask your inviter for a new invitation.",

          INVITATION_EXPIRED:
            "This invitation has expired. Please ask your inviter to send a new invitation.",

          INVITATION_ALREADY_CONSUMED: "This invitation has already been used.",

          EMAIL_VERIFICATION_REQUIRED:
            "Please verify your email address before accepting this invitation.",
        };

        setErrorMessage(
          (error.code && errorMessages[error.code]) ||
            error.message ||
            "Unable to accept the invitation. Please try again.",
        );
      } else if (error instanceof Error) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const createAccountHref = `/create-account?flow=invitation&token=${encodeURIComponent(invitationToken)}`;

  const headingClass =
    "text-[30px] font-semibold leading-[1.2] tracking-[-0.03em] text-foreground sm:text-[32px] md:text-[36px]";

  const descriptionClass =
    "mx-auto mt-2 max-w-97.5 text-sm leading-6 text-muted-foreground";

  const iconClass =
    "flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#7D57EF]/10 bg-[#7D57EF]/[0.045] text-[#7D57EF] dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/[0.06] dark:text-[#B4A0FF]";

  const detailBoxClass = "rounded-lg border border-border bg-card p-4 sm:p-5";

  return (
    <Card className="w-full rounded-xl border border-border bg-card py-0 shadow-none">
      <CardContent className="p-6 sm:p-8">
        <Link
          href="/sign-in"
          className="mb-8 inline-flex w-fit items-center gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:mb-9 sm:text-sm"
        >
          <ArrowLeft className="size-3.5" />
          Back to sign in
        </Link>

        {acceptedInvitation ? (
          <>
            <div className="mx-auto mb-6 flex size-11 items-center justify-center rounded-xl border border-[#7D57EF]/10 bg-[#7D57EF]/4.5 text-[#7D57EF] dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/6 dark:text-[#B4A0FF] sm:mb-7 sm:size-12">
              <CheckCircle2 className="size-5 sm:size-6" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className={headingClass}>Invitation accepted</h1>

              <p className={descriptionClass}>
                You&apos;ve successfully joined the organization. You can now
                sign in to continue.
              </p>
            </div>

            <div className={`${detailBoxClass} mt-8 space-y-4 sm:mt-9`}>
              <div className="flex items-start gap-3">
                <div className={iconClass}>
                  <Mail className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    Organization
                  </p>
                  <p className="mt-1 wrap-break-word text-sm font-medium text-foreground sm:text-[15px]">
                    {acceptedInvitation.organizationName}
                  </p>
                </div>
              </div>

              <div className="h-px bg-border" />

              <div className="flex items-start gap-3">
                <div className={iconClass}>
                  <ShieldCheck className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    Assigned role
                  </p>
                  <p className="mt-1 text-sm font-medium capitalize text-foreground sm:text-[15px]">
                    {acceptedInvitation.role}
                  </p>
                </div>
              </div>
            </div>

            <Link
              href="/sign-in"
              className="btn-primary mt-8 flex h-11 w-full items-center justify-center rounded-md text-sm sm:h-12 sm:text-[15px]"
            >
              Sign in
            </Link>
          </>
        ) : status === "available" ? (
          <>
            <div className="mx-auto mb-6 flex size-11 items-center justify-center rounded-xl border border-[#7D57EF]/10 bg-[#7D57EF]/4.5 text-[#7D57EF] dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/6 dark:text-[#B4A0FF] sm:mb-7 sm:size-12">
              <Mail className="size-5 sm:size-6" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className={headingClass}>You&apos;re invited</h1>

              <p className={descriptionClass}>
                You&apos;ve been invited to join an organization. Review your
                invitation details below to continue.
              </p>
            </div>

            {/* Invitation Details */}
            <div className={`${detailBoxClass} mt-8 space-y-4 sm:mt-9`}>
              <div className="flex items-start gap-3">
                <div className={iconClass}>
                  <Mail className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    Invitation
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground sm:text-[15px]">
                    Organization invitation
                  </p>
                </div>
              </div>

              <div className="h-px bg-border" />

              <div className="flex items-start gap-3">
                <div className={iconClass}>
                  <ShieldCheck className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    Organization and role
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground sm:text-[15px]">
                    Confirmed after acceptance
                  </p>
                </div>
              </div>

              <div className="h-px bg-border" />

              <div className="flex items-start gap-3">
                <div className={iconClass}>
                  <Clock3 className="size-4" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    Invitation status
                  </p>
                  <p className="mt-1 text-sm font-medium text-foreground sm:text-[15px]">
                    Pending acceptance
                  </p>
                </div>
              </div>
            </div>

            {/* Invitation Form */}
            <form onSubmit={handleSubmit} className="mt-7 sm:mt-8">
              <div className="space-y-2">
                <Label
                  htmlFor="invitationToken"
                  className="text-xs font-medium text-foreground sm:text-sm"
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
                  className="h-11 rounded-md border-input bg-background px-3.5 text-sm text-foreground placeholder:text-muted-foreground shadow-none transition-colors duration-150 hover:border-ring focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 sm:h-12"
                />
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm leading-5 text-destructive"
                >
                  {errorMessage}
                </div>
              )}

              <Button
                type="submit"
                disabled={isSubmitting || !invitationToken.trim()}
                className="btn-primary mt-5 h-11 w-full cursor-pointer text-sm sm:mt-6 sm:h-12 sm:text-[15px]"
              >
                {isSubmitting ? "Accepting invitation..." : "Accept invitation"}
              </Button>
            </form>

            <p className="mt-6 text-center text-xs leading-6 text-muted-foreground sm:mt-7 sm:text-sm">
              No account?{" "}
              <Link
                href={createAccountHref}
                className="font-medium text-[#7D57EF] transition-colors hover:text-[#6842D8] dark:text-[#B4A0FF] dark:hover:text-white"
              >
                Create an account
              </Link>{" "}
              using this invitation and the matching email.
            </p>
          </>
        ) : (
          <>
            <div className="mx-auto mb-6 flex size-11 items-center justify-center rounded-xl border border-[#7D57EF]/10 bg-[#7D57EF]/4.5 text-[#7D57EF] dark:border-[#B4A0FF]/15 dark:bg-[#B4A0FF]/6 dark:text-[#B4A0FF] sm:mb-7 sm:size-12">
              <Info className="size-5 sm:size-6" strokeWidth={1.8} />
            </div>

            <div className="text-center">
              <h1 className={headingClass}>Invitation unavailable</h1>

              <p className={descriptionClass}>
                This invitation may have expired or already been used. Sign in
                or ask your inviter for a new invitation.
              </p>
            </div>

            <Link
              href="/sign-in"
              className="btn-primary mt-8 flex h-11 w-full items-center justify-center rounded-md text-sm sm:mt-9 sm:h-12 sm:text-[15px]"
            >
              Back to sign in
            </Link>
          </>
        )}

        {/* Footer */}
        <div className="mt-8 border-t border-border pt-5">
          <p className="text-center text-[11px] leading-5 text-muted-foreground">
            © 2026 Nixora · Privacy · Terms
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

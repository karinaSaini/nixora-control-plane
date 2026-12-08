import { EmailVerification } from "@/components/auth/email-verification";

type VerificationState =
  | "sent"
  | "resent"
  | "verified"
  | "expired"
  | "delayed"
  | "required";

interface VerifyEmailPageProps {
  searchParams: Promise<{
    state?: string;
    token?: string;
  }>;
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const { state, token } = await searchParams;

  const validStates: VerificationState[] = [
    "sent",
    "resent",
    "verified",
    "expired",
    "delayed",
    "required",
  ];

  const initialState: VerificationState = validStates.includes(
    state as VerificationState,
  )
    ? (state as VerificationState)
    : "sent";

  return (
    <section className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#F7F6FA] px-5 py-20 text-foreground sm:px-8 lg:px-10 xl:px-12 dark:bg-[#08070C]">
      {/* Subtle background depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(125,87,239,0.035),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_50%_40%,rgba(125,87,239,0.045),transparent_65%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-140">
        <EmailVerification
          initialState={initialState}
          verificationToken={token}
        />
      </div>
    </section>
  );
}

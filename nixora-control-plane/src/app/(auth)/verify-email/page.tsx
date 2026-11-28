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
  }>;
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const { state } = await searchParams;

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
    <section className="flex min-h-dvh items-center justify-center bg-[#0A0A0D] px-5 py-10 sm:px-8 lg:px-10 xl:px-12">
      <div className="mx-auto w-full max-w-125">
        {/* Mobile Brand */}
        <div className="mb-8 flex items-center gap-2.5 sm:mb-10 lg:hidden"></div>

        <EmailVerification initialState={initialState} />
      </div>
    </section>
  );
}

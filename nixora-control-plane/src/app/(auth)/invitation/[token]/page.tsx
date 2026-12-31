import { InvitationForm } from "@/components/auth/invitation-form";

interface InvitationPageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ invitation_token?: string | string[] }>;
}

export default async function InvitationPage({
  params,
  searchParams,
}: InvitationPageProps) {
  const [{ token }, { invitation_token }] = await Promise.all([
    params,
    searchParams,
  ]);
  const queryToken = Array.isArray(invitation_token)
    ? invitation_token[0]
    : invitation_token;

  return (
    <section className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#F7F6FA] px-5 py-20 text-foreground sm:px-8 lg:px-10 xl:px-12 dark:bg-[#08070C]">
      {/* Subtle background depth */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(125,87,239,0.035),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_50%_40%,rgba(125,87,239,0.045),transparent_65%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-140">
        <InvitationForm
          initialState="available"
          queryToken={queryToken ?? ""}
          pathToken={decodeURIComponent(token)}
        />
      </div>
    </section>
  );
}

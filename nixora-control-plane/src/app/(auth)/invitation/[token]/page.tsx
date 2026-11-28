import { InvitationForm } from "@/components/auth/invitation-form";

interface InvitationPageProps {
  params: Promise<{ token: string }>;
}

export default async function InvitationPage({ params }: InvitationPageProps) {
  const { token } = await params;

  return (
    <section className="flex min-h-dvh items-center justify-center bg-[#0A0A0D] px-5 py-10 sm:px-8 lg:px-10 xl:px-12">
      <div className="mx-auto w-full max-w-125">
        <div className="mb-8 flex items-center gap-2.5 sm:mb-10"></div>

        <InvitationForm initialState="available" invitationToken={token} />
      </div>
    </section>
  );
}

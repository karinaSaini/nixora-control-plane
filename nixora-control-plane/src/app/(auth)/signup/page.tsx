import { redirect } from "next/navigation";

interface SignupPageProps {
  searchParams: Promise<{
    invitation_token?: string;
  }>;
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
  const { invitation_token } = await searchParams;

  if (invitation_token) {
    redirect(
      `/create-account?flow=invitation&token=${encodeURIComponent(invitation_token)}`,
    );
  }

  redirect("/create-account");
}

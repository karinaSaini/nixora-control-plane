import Image from "next/image";
import { McpSignInForm } from "@/components/auth/mcp-sign-in-form";

interface McpSignInPageProps {
  searchParams: Promise<{
    external_auth_id?: string | string[];
  }>;
}

export default async function McpSignInPage({
  searchParams,
}: McpSignInPageProps) {
  const params = await searchParams;
  const externalAuthId = Array.isArray(params.external_auth_id)
    ? params.external_auth_id[0] ?? null
    : params.external_auth_id ?? null;

  return (
    <section className="relative flex min-h-full items-start justify-center overflow-hidden bg-[#F7F6FA] px-5 py-24 text-foreground sm:px-8 lg:px-10 xl:px-12 dark:bg-[#08070C]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgba(125,87,239,0.035),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_50%_35%,rgba(125,87,239,0.045),transparent_65%)]"
      />

      <div className="relative z-10 mx-auto w-full max-w-140">
        <div className="mb-10 flex items-center lg:hidden">
          <Image
            src="/nixora-logo-light.svg"
            alt="Nixora"
            width={140}
            height={56}
            priority
            className="h-7 w-auto object-contain dark:hidden"
          />
          <Image
            src="/nixora-logo.svg"
            alt="Nixora"
            width={140}
            height={56}
            priority
            className="hidden h-7 w-auto object-contain dark:block"
          />
        </div>

        <McpSignInForm externalAuthId={externalAuthId} />
      </div>
    </section>
  );
}

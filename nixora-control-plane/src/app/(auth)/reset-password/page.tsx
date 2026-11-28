import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export default function ResetPasswordPage() {
  return (
    <section className="flex min-h-dvh items-center justify-center bg-[#0A0A0D] px-5 py-10 sm:px-8 lg:px-10 xl:px-12">
      <div className="mx-auto w-full max-w-130">
        {/* Mobile Brand */}
        <div className="mb-8 flex items-center gap-2.5 sm:mb-10 lg:hidden"></div>

        <ResetPasswordForm />
      </div>
    </section>
  );
}

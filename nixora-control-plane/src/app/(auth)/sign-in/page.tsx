import { SignInForm } from "@/components/auth/sign-in-form";

export default function SignInPage() {
  return (
    <section className="flex min-h-full items-center justify-center bg-[#0A0A0D] px-5 py-10 sm:px-8 lg:px-10 xl:px-12">
      {" "}
      <div className="mx-auto w-full max-w-140">
        {/* Mobile Brand */}
        <div className="mb-10 flex items-center gap-2.5 lg:hidden">
          <div className="flex size-8 items-center justify-center rounded-lg bg-[#8B5CF6] text-sm font-bold text-white">
            N
          </div>
          <span className="text-[15px] font-semibold tracking-tight text-[#F4F4F5]">
            nixora
          </span>
        </div>

        <SignInForm />
      </div>
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Check,
  ChevronRight,
  Copy,
  Info,
  Folder,
  Fingerprint,
} from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import ConsoleFooter from "@/components/layout/ConsoleFooter";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const initialChecksum =
  "c7a21f0e9b4d6a835f101e28d4b70ca92f8356e1a908d67c3b52e614a0df7639";

const initialFileName = "checkout-api-2026-11-02.tar.gz";
const initialFileSize = 19_293_798;

const steps = [
  { number: 1, label: "Workload", completed: true },
  { number: 2, label: "Archive & root", completed: true },
  { number: 3, label: "Review", active: true },
  { number: 4, label: "Upload" },
  { number: 5, label: "Verify" },
];

function formatBytes(bytes: number) {
  if (!bytes) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];
  const index = Math.min(
    Math.floor(Math.log(bytes) / Math.log(1024)),
    units.length - 1,
  );

  return `${(bytes / 1024 ** index).toFixed(1)} ${units[index]}`;
}

export default function UploadReviewPage() {
  const params = useParams<{ workloadId: string }>();
  const router = useRouter();

  const workloadName = params.workloadId || "checkout-api";
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [projectRoot, setProjectRoot] = useState("services/checkout");
  const [checksum, setChecksum] = useState(initialChecksum);
  const [message, setMessage] = useState("");

  const fileName = selectedFile?.name || initialFileName;
  const fileSize = formatBytes(selectedFile?.size ?? initialFileSize);

  const exactSize = `${(selectedFile?.size ?? initialFileSize).toLocaleString(
    "en-US",
  )} bytes`;

  const showMessage = (text: string) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2500);
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setMessage("");

    try {
      const buffer = await file.arrayBuffer();
      const hashBuffer = await crypto.subtle.digest("SHA-256", buffer);

      const hash = Array.from(new Uint8Array(hashBuffer))
        .map((byte) => byte.toString(16).padStart(2, "0"))
        .join("");

      setChecksum(hash);
    } catch {
      setMessage("Unable to calculate the file checksum.");
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(checksum);
      showMessage("SHA-256 checksum copied to clipboard.");
    } catch {
      showMessage("Unable to copy checksum.");
    }
  };

  const handleUpload = () => {
    showMessage("Bundle upload will be available when the API is connected.");
  };

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-[1440px] flex-col px-3 py-5 min-[375px]:px-4 sm:px-6 sm:py-7 lg:px-8 xl:px-10">
        {/* Breadcrumbs */}
        <nav className="mb-6 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-2 text-xs sm:mb-7">
          <button
            type="button"
            onClick={() => router.push("/workloads")}
            className="shrink-0 cursor-pointer text-[#71717A] transition-colors hover:text-white"
          >
            Workloads
          </button>

          <ChevronRight size={13} className="shrink-0 text-[#52525B]" />

          <button
            type="button"
            onClick={() => router.push(`/workloads/${workloadName}`)}
            className="max-w-[140px] truncate text-left text-[#71717A] transition-colors hover:text-white sm:max-w-none"
          >
            {workloadName}
          </button>

          <ChevronRight size={13} className="shrink-0 text-[#52525B]" />

          <span className="shrink-0 text-[#71717A]">Sources</span>

          <ChevronRight size={13} className="shrink-0 text-[#52525B]" />

          <span className="shrink-0 font-medium text-[#A1A1AA]">Upload</span>
        </nav>

        {/* Page Header */}
        <div className="flex flex-col gap-4 border-b border-white/8 pb-5 sm:gap-5 sm:pb-6">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-[#FAFAFA] min-[375px]:text-2xl sm:text-[28px]">
              Upload source bundle
            </h1>

            <p className="mt-2 max-w-xl text-xs leading-relaxed text-[#85858F] sm:text-sm">
              Review your archive before uploading it for verification.
            </p>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="mt-6 w-full max-w-[620px]">
          <div className="grid grid-cols-5 items-start">
            {steps.map((step, index) => (
              <div
                key={step.number}
                className="relative flex min-w-0 flex-col items-center text-center"
              >
                {index !== steps.length - 1 && (
                  <div
                    className={`absolute left-1/2 top-3.5 h-px w-full ${
                      step.completed ? "bg-white/20" : "bg-white/[0.08]"
                    }`}
                  />
                )}

                <div
                  className={`relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium ${
                    step.active
                      ? "border-[#A78BFA]/50 bg-[#A78BFA]/15 text-[#C4B5FD]"
                      : step.completed
                        ? "border-white/15 bg-[#111113] text-[#D4D4D8]"
                        : "border-white/10 bg-[#111113] text-[#71717A]"
                  }`}
                >
                  {step.completed ? <Check size={13} /> : step.number}
                </div>

                <span
                  className={`mt-2 max-w-full px-0.5 text-[9px] leading-tight min-[375px]:text-[10px] sm:text-xs ${
                    step.active
                      ? "font-medium text-[#C4B5FD]"
                      : step.completed
                        ? "text-[#A1A1AA]"
                        : "text-[#71717A]"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Feedback Message */}
        {message && (
          <div className="mt-5 flex min-w-0 items-start gap-3 rounded-lg border border-[#A78BFA]/20 bg-[#A78BFA]/6 px-3 py-3 text-xs leading-relaxed text-[#D4D4D8] sm:mt-6 sm:px-4 sm:py-3.5">
            <Info size={15} className="mt-0.5 shrink-0 text-[#A78BFA]" />
            <p className="min-w-0 break-words">{message}</p>
          </div>
        )}

        {/* Main Content */}
        <div className="mt-5 grid min-w-0 grid-cols-1 items-start gap-4 sm:mt-6 sm:gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)] lg:gap-6">
          {/* Left Column */}
          <div className="flex min-w-0 flex-col gap-4 sm:gap-5">
            {/* Archive and Project Root */}
            <Card className="min-w-0 gap-0 rounded-xl border-white/9 bg-[#111113] py-0 shadow-none">
              <CardHeader className="border-b border-white/[0.07] px-4 py-4 sm:px-5">
                <CardTitle className="text-sm font-medium text-[#F4F4F5]">
                  Archive and project root
                </CardTitle>
              </CardHeader>

              <CardContent className="space-y-5 p-4 sm:space-y-6 sm:p-5">
                <div className="min-w-0">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] text-[#71717A]">
                      Accepted archives: .zip, .tar, .gz
                    </span>
                  </div>

                  <div className="flex min-w-0 flex-col gap-4 rounded-lg border border-dashed border-white/[0.14] bg-[#0B0B0D] p-3.5 sm:p-5 md:flex-row md:items-center md:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="break-all text-xs font-medium leading-relaxed text-[#E4E4E7]">
                          {fileName}
                        </p>

                        <p className="mt-1.5 text-xs text-[#85858F]">
                          {fileSize}
                        </p>
                      </div>
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".zip,.tar,.gz"
                      className="hidden"
                      onChange={handleFileChange}
                    />

                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      className="h-9 w-full shrink-0 cursor-pointer border-white/12 bg-transparent px-3 text-xs font-medium text-[#E4E4E7] hover:border-white/25 hover:bg-white/5 hover:text-white sm:w-auto"
                    >
                      Choose another file
                    </Button>
                  </div>
                </div>

                {/* Project Root */}
                <div className="min-w-0 space-y-2">
                  <Label
                    htmlFor="project-root"
                    className="text-xs font-medium text-[#D4D4D8]"
                  >
                    Project root
                  </Label>

                  <div className="relative min-w-0">
                    <Folder
                      size={15}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
                    />

                    <Input
                      id="project-root"
                      value={projectRoot}
                      onChange={(event) => setProjectRoot(event.target.value)}
                      className="h-10 min-w-0 border-white/15 bg-[#0B0B0D] pl-9 text-xs text-[#E4E4E7] focus-visible:border-[#A78BFA]/50 focus-visible:ring-1 focus-visible:ring-[#A78BFA]/20"
                    />
                  </div>

                  <p className="text-[11px] leading-relaxed text-[#85858F]">
                    Relative path within the archive containing the project.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Size and Fingerprint */}
            <Card className="min-w-0 gap-0 rounded-xl border-white/[0.09] bg-[#111113] py-0 shadow-none">
              <CardHeader className="border-b border-white/[0.07] px-4 py-4 sm:px-5">
                <div className="flex items-center gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04]">
                    <Fingerprint size={17} className="text-[#A78BFA]" />
                  </div>

                  <CardTitle className="text-sm font-medium text-[#F4F4F5]">
                    Size and fingerprint
                  </CardTitle>
                </div>
              </CardHeader>

              <CardContent className="space-y-4 p-4 sm:space-y-5 sm:p-5">
                {/* Archive Size */}
                <div className="flex min-w-0 items-start justify-between gap-3 sm:gap-4">
                  <p className="text-xs text-[#85858F]">Archive size</p>

                  <div className="min-w-0 text-right">
                    <p className="text-xs font-medium text-[#E4E4E7]">
                      {fileSize}
                    </p>

                    <p className="mt-1 break-all text-[11px] text-[#71717A]">
                      {exactSize}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-white/[0.07]" />

                {/* SHA-256 */}
                <div className="min-w-0">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-[#D4D4D8]">
                      SHA-256
                    </p>
                  </div>

                  <div className="min-w-0 rounded-lg border border-white/[0.08] bg-[#0B0B0D] p-3">
                    <p className="break-all font-mono text-[10px] leading-[1.8] text-[#A1A1AA] min-[375px]:text-[11px]">
                      {checksum}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCopy}
                    className="mt-3 h-9 w-full cursor-pointer gap-2 border-white/12 bg-transparent px-3 text-xs font-medium text-[#D4D4D8] hover:border-white/25 hover:bg-white/5 hover:text-white sm:w-auto"
                  >
                    <Copy size={13} />
                    Copy checksum
                  </Button>
                </div>

                <p className="text-[11px] leading-relaxed text-[#85858F]">
                  The server verifies the archive size, checksum and project
                  root before the bundle becomes ready.
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="flex min-w-0 flex-col gap-4 sm:gap-5 lg:sticky lg:top-6">
            {/* Workload */}
            <Card className="min-w-0 gap-0 rounded-xl border-white/[0.09] bg-[#111113] py-0 shadow-none">
              <CardHeader className="border-b border-white/[0.07] px-4 py-4">
                <CardTitle className="text-sm font-medium text-[#F4F4F5]">
                  Workload
                </CardTitle>
              </CardHeader>

              <CardContent className="p-4">
                <p className="text-xs text-[#85858F]">
                  Source will be attached to
                </p>

                <div className="mt-3 flex min-w-0 items-center gap-3 rounded-lg border border-white/[0.07] bg-[#0B0B0D] p-3">
                  <div className="min-w-0 flex-1">
                    <p className="break-all text-sm font-medium text-[#E4E4E7]">
                      {workloadName}
                    </p>

                    <p className="mt-1 text-[11px] text-[#85858F]">
                      Production
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Information Notice */}
            <div className="rounded-xl border border-[#A78BFA]/20 bg-[#A78BFA]/[0.06] p-4">
              <div className="flex items-center gap-2.5">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-[#A78BFA]/20 bg-[#A78BFA]/10">
                  <Info size={15} className="text-[#B69AFF]" />
                </div>

                <p className="text-xs font-medium text-[#C4B5FD]">
                  Upload is not the final step
                </p>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#A78BFA]">
                Once the archive is received, verification starts. You can
                deploy only after verification succeeds.
              </p>
            </div>

            {/* Actions */}
            <Card className="min-w-0 gap-0 rounded-xl border-white/9 bg-[#111113] py-0 shadow-none">
              <CardContent className="flex flex-col gap-3 p-4">
                <Button
                  type="button"
                  onClick={handleUpload}
                  disabled={!projectRoot.trim()}
                  className="btn-primary h-10 w-full cursor-pointer rounded-md border border-[#EDEDED] bg-[#EDEDED] px-4 text-xs font-medium text-black hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Upload bundle
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  className="h-10 w-full cursor-pointer border-white/12 bg-transparent px-4 text-xs font-medium text-[#E4E4E7] hover:border-white/25 hover:bg-white/5 hover:text-white"
                >
                  Back
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-auto pt-7 sm:pt-8">
          <ConsoleFooter />
        </div>
      </div>
    </AppLayout>
  );
}

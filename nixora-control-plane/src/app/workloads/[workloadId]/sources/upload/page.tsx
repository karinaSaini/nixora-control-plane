"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Folder,
  Hash,
} from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import { Card } from "@/components/ui/card";
import { apiRequest, apiUploadWithProgress } from "@/lib/api";

import {
  SourceBundleUpload,
  type UploadStep,
  getContentType,
} from "@/components/workloads/source-bundle-upload/SourceBundleUpload";

import { SourceBundleError } from "@/components/workloads/source-bundle-upload/SourceBundleError";

const ACCEPTED_EXTENSIONS = [".zip", ".tar", ".gz", ".tgz"];
const MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024;
const POLL_INTERVAL_MS = 2000;
const MAX_POLL_ATTEMPTS = 90;

type CreateSourceBundleResponse = {
  data: {
    source_bundle_id: string;
    workload_id: string;
    upload_url: string;
    upload_method: string;
    expires_in: number;
    upload_fields: Record<string, string>;
  };
};

type UploadSourceBundleResponse = {
  data: {
    source_bundle_id: string;
    status: "uploaded";
    size_bytes: number;
  };
};

type CompleteSourceBundleResponse = {
  data: {
    source_bundle_id: string;
    status: string;
  };
};

type GetSourceBundleResponse = {
  data: {
    source_bundle: {
      id: string;
      workload_id: string;
      status: string;
      retryable: boolean;
      failure: {
        code: string;
        message: string;
      } | null;
      created_at: string | null;
      updated_at: string | null;
    };
  };
};

async function calculateSHA256(file: File) {
  const buffer = await file.arrayBuffer();
  const hash = await crypto.subtle.digest("SHA-256", buffer);

  return Array.from(new Uint8Array(hash))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function formatDate(date: Date) {
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

export default function UploadSourceBundlePage() {
  const params = useParams<{ workloadId: string }>();
  const router = useRouter();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const projectRootInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [checksum, setChecksum] = useState("");
  const [receivedChecksum, setReceivedChecksum] = useState("");
  const [projectRoot, setProjectRoot] = useState(".");
  const [isCalculating, setIsCalculating] = useState(false);
  const [error, setError] = useState("");
  const [verificationMessage, setVerificationMessage] = useState("");
  const [currentStep, setCurrentStep] = useState<UploadStep>("choose");

  const [bundleId, setBundleId] = useState("");
  const [uploadedAt, setUploadedAt] = useState("");

  // Upload progress state
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatus, setUploadStatus] = useState("Preparing upload...");

  const workloadId = params.workloadId;

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setVerificationMessage("");
    setChecksum("");
    setReceivedChecksum("");
    setSelectedFile(null);
    setBundleId("");
    setUploadedAt("");
    setUploadProgress(0);
    setUploadStatus("Preparing upload...");

    const lowerName = file.name.toLowerCase();
    const isSupported = ACCEPTED_EXTENSIONS.some((extension) =>
      lowerName.endsWith(extension),
    );

    if (!isSupported || !getContentType(file.name)) {
      setError("Unsupported file format. Choose a ZIP, TAR or GZIP archive.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setSelectedFile(file);
      setCurrentStep("too-large");
      event.target.value = "";
      return;
    }

    setSelectedFile(file);
    setIsCalculating(true);

    try {
      const hash = await calculateSHA256(file);
      setChecksum(hash);
    } catch {
      setSelectedFile(null);
      setError("Unable to calculate the file checksum. Please try again.");
    } finally {
      setIsCalculating(false);
      event.target.value = "";
    }
  }

  function removeSelectedFile() {
    setSelectedFile(null);
    setChecksum("");
    setReceivedChecksum("");
    setError("");
    setVerificationMessage("");
    setProjectRoot(".");
    setBundleId("");
    setUploadedAt("");
    setUploadProgress(0);
    setUploadStatus("Preparing upload...");
    setCurrentStep("choose");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function pollBundleStatus(sourceBundleId: string) {
    for (let attempt = 0; attempt < MAX_POLL_ATTEMPTS; attempt++) {
      const response = await apiRequest<GetSourceBundleResponse>(
        `/v1/source-bundles/${encodeURIComponent(sourceBundleId)}`,
        { method: "GET" },
      );

      const bundle = response.data.source_bundle;

      if (bundle.id !== sourceBundleId) {
        throw new Error("The server returned an unexpected source bundle.");
      }

      if (bundle.status === "verified") {
        setVerificationMessage("");

        router.push(
          `/workloads/${encodeURIComponent(workloadId)}/sources/${encodeURIComponent(sourceBundleId)}`,
        );

        return;
      }

      if (
        [
          "rejected",
          "quarantined",
          "verification_attention_required",
          "cancelled",
        ].includes(bundle.status)
      ) {
        const failureMessage =
          bundle.failure?.message ||
          (bundle.status === "cancelled"
            ? "The source bundle upload was cancelled."
            : "The source bundle could not be verified.");

        setError(failureMessage);
        setVerificationMessage("");
        setCurrentStep("choose");
        return;
      }

      if (bundle.status !== "verifying") {
        throw new Error(`Unexpected source bundle status: ${bundle.status}`);
      }

      setVerificationMessage(
        `Verification is still in progress. Checking status (${attempt + 1}/${MAX_POLL_ATTEMPTS}).`,
      );

      await sleep(POLL_INTERVAL_MS);
    }

    setVerificationMessage(
      "Verification is taking longer than expected. Your bundle is still being processed. You can return to this workload and check again later.",
    );
    setCurrentStep("verifying");
  }

  async function handleUpload() {
    if (!selectedFile || !checksum || isCalculating) return;

    setReceivedChecksum("");
    setError("");
    setVerificationMessage("");
    setBundleId("");
    setUploadedAt("");
    setUploadProgress(0);
    setUploadStatus("Preparing upload...");
    setCurrentStep("uploading");

    try {
      // Step 1: Create source bundle.
      const createResponse = await apiRequest<CreateSourceBundleResponse>(
        "/v1/source-bundles",
        {
          method: "POST",
          body: JSON.stringify({
            workload_id: workloadId,
            filename: selectedFile.name,
            content_type: getContentType(selectedFile.name),
            size_bytes: selectedFile.size,
            checksum_sha256: checksum,
            project_root: projectRoot,
            manifest: {},
            cli: {},
          }),
        },
      );

      const sourceBundleId = createResponse.data.source_bundle_id;
      setBundleId(sourceBundleId);

      // Step 2: Upload archive with real-time progress.
      const formData = new FormData();
      formData.append("file", selectedFile);

      setUploadStatus("Uploading archive...");

      const uploadResponse =
        await apiUploadWithProgress<UploadSourceBundleResponse>(
          `/v1/source-bundles/${encodeURIComponent(sourceBundleId)}/upload`,
          formData,
          (percentage) => {
            setUploadProgress(percentage);
          },
        );

      if (
        uploadResponse.data.status !== "uploaded" ||
        uploadResponse.data.size_bytes !== selectedFile.size ||
        uploadResponse.data.source_bundle_id !== sourceBundleId
      ) {
        throw new Error("File upload could not be confirmed by the server.");
      }

      setUploadProgress(100);
      setUploadStatus("Upload complete");
      setUploadedAt(formatDate(new Date()));

      // Show upload success before starting verification.
      setCurrentStep("uploaded");

      await sleep(4000);

      // Step 3: Request backend verification.
      setCurrentStep("verifying");

      const completeResponse = await apiRequest<CompleteSourceBundleResponse>(
        `/v1/source-bundles/${encodeURIComponent(sourceBundleId)}/complete`,
        {
          method: "POST",
          headers: {
            "Idempotency-Key": crypto.randomUUID(),
          },
        },
      );

      if (completeResponse.data.source_bundle_id !== sourceBundleId) {
        throw new Error("The server returned an unexpected source bundle.");
      }

      if (completeResponse.data.status === "verified") {
        router.push(
          `/workloads/${encodeURIComponent(workloadId)}/sources/${encodeURIComponent(sourceBundleId)}`,
        );

        return;
      }

      if (
        [
          "rejected",
          "quarantined",
          "verification_attention_required",
          "cancelled",
        ].includes(completeResponse.data.status)
      ) {
        await pollBundleStatus(sourceBundleId);
        return;
      }

      if (completeResponse.data.status !== "verifying") {
        throw new Error(
          `Unexpected completion status: ${completeResponse.data.status}`,
        );
      }

      // Step 4: Poll GET until verification reaches a terminal status.
      await pollBundleStatus(sourceBundleId);
    } catch (err) {
      setVerificationMessage("");
      setCurrentStep("choose");

      setError(
        err instanceof Error
          ? err.message
          : "Unable to process source bundle. Please try again.",
      );
    }
  }

  function handlePreviewChecksumError() {
    if (!checksum) return;

    const previewChecksum =
      checksum.slice(0, 63) + (checksum.endsWith("0") ? "1" : "0");

    setReceivedChecksum(previewChecksum);
    setCurrentStep("checksum-mismatch");
  }

  function handlePreviewProjectRootError() {
    setProjectRoot("apps/store");
    setCurrentStep("project-root-not-found");
  }

  function handleCorrectProjectRoot() {
    setCurrentStep("choose");

    requestAnimationFrame(() => {
      projectRootInputRef.current?.focus();
    });
  }

  function handleTryChooseAnother() {
    removeSelectedFile();
    fileInputRef.current?.click();
  }

  function handleCancel() {
    router.push(`/workloads/${encodeURIComponent(workloadId)}`);
  }

  const isErrorStep = [
    "too-large",
    "storage-unavailable",
    "checksum-mismatch",
    "project-root-not-found",
  ].includes(currentStep);

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-360 flex-1 flex-col px-3 py-5 sm:px-6 sm:py-7 lg:px-8">
        <div className="mb-6">
          <button
            type="button"
            onClick={handleCancel}
            className="mb-5 inline-flex items-center gap-2 text-xs text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="size-3.5" />
            Back to workload
          </button>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-card-foreground sm:text-3xl">
            Upload source bundle
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Upload your application source archive. Nixora will verify the
            archive before it becomes available for deployment.
          </p>
        </div>

        <div className="grid min-w-0 grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(260px,0.8fr)]">
          {isErrorStep ? (
            <SourceBundleError
              currentStep={currentStep}
              selectedFile={selectedFile}
              checksum={checksum}
              receivedChecksum={receivedChecksum}
              projectRoot={projectRoot}
              maxFileSizeBytes={MAX_FILE_SIZE_BYTES}
              onRemoveFile={removeSelectedFile}
              onStepChange={setCurrentStep}
              onCorrectProjectRoot={handleCorrectProjectRoot}
              onTryChooseAnother={handleTryChooseAnother}
            />
          ) : (
            <SourceBundleUpload
              currentStep={currentStep}
              selectedFile={selectedFile}
              checksum={checksum}
              projectRoot={projectRoot}
              isCalculating={isCalculating}
              bundleId={bundleId}
              uploadedAt={uploadedAt}
              verificationMessage={verificationMessage}
              uploadProgress={uploadProgress}
              uploadStatus={uploadStatus}
              fileInputRef={fileInputRef}
              projectRootInputRef={projectRootInputRef}
              onFileChange={handleFileChange}
              onRemoveFile={removeSelectedFile}
              onProjectRootChange={setProjectRoot}
              onUpload={handleUpload}
              onCancel={handleCancel}
            />
          )}

          <div className="flex min-w-0 flex-col gap-5">
            <Card className="rounded-xl border-border bg-card p-4 shadow-none sm:p-5">
              <h2 className="text-sm font-semibold text-card-foreground">
                Upload checklist
              </h2>

              <div className="mt-4 space-y-4">
                <div className="flex items-start gap-3">
                  <FileText className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      Supported formats
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      ZIP, TAR and GZIP archives.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Hash className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      SHA-256 checksum
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Calculated from your selected archive.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Folder className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                  <div>
                    <p className="text-xs font-medium text-foreground">
                      Project root
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Specify the application directory inside your archive.
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            <Card className="rounded-xl border-border bg-card p-4 shadow-none sm:p-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-card-foreground">
                  Verification before deployment
                </h2>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
                Upload acceptance does not mean your bundle is ready. Nixora
                verifies the archive before allowing it to be deployed.
              </p>

              <div className="mt-4 space-y-3">
                {[
                  "Upload archive",
                  "Verify source bundle",
                  "Ready to deploy",
                ].map((step, index) => (
                  <div key={step} className="flex items-center gap-2.5">
                    <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border text-[10px] text-muted-foreground">
                      {index + 1}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {step}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {error && currentStep === "choose" && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-3"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-400" />
            <p className="text-xs leading-relaxed text-red-400">{error}</p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

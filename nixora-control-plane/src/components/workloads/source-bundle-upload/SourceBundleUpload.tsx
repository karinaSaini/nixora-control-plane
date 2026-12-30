"use client";

import type { ChangeEvent, RefObject } from "react";
import {
  CheckCircle2,
  FileArchive,
  Folder,
  LoaderCircle,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export type UploadStep =
  | "choose"
  | "uploaded"
  | "uploading"
  | "verifying"
  | "too-large"
  | "storage-unavailable"
  | "checksum-mismatch"
  | "project-root-not-found";

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function getContentType(filename: string) {
  const lowerName = filename.toLowerCase();

  if (lowerName.endsWith(".zip")) return "application/zip";
  if (lowerName.endsWith(".tar")) return "application/x-tar";
  if (lowerName.endsWith(".gz") || lowerName.endsWith(".tgz")) {
    return "application/gzip";
  }

  return "";
}

type Props = {
  currentStep: UploadStep;
  selectedFile: File | null;
  checksum: string;
  projectRoot: string;
  isCalculating: boolean;
  bundleId: string;
  uploadedAt: string;
  verificationMessage: string;
  uploadProgress: number;
  uploadStatus: string;
  fileInputRef: RefObject<HTMLInputElement | null>;
  projectRootInputRef: RefObject<HTMLInputElement | null>;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: () => void;
  onProjectRootChange: (value: string) => void;
  onUpload: () => void;
  onCancel: () => void;
};

export function SourceBundleUpload({
  currentStep,
  selectedFile,
  checksum,
  projectRoot,
  isCalculating,
  bundleId,
  uploadedAt,
  verificationMessage,
  uploadProgress,
  uploadStatus,
  fileInputRef,
  projectRootInputRef,
  onFileChange,
  onRemoveFile,
  onProjectRootChange,
  onUpload,
  onCancel,
}: Props) {
  return (
    <Card className="min-w-0 overflow-hidden rounded-xl bg-card p-0 shadow-none">
      {currentStep === "choose" && (
        <div className="space-y-5 p-4 sm:p-5">
          <div data-onboarding="source-upload-archive">
            <h2 className="text-sm font-semibold text-card-foreground">
              Choose archive
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Select a compressed source package.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept=".zip,.tar,.gz,.tgz,application/zip,application/x-tar,application/gzip"
            className="hidden"
            onChange={onFileChange}
          />

          {!selectedFile ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-44 w-full flex-col items-center justify-center rounded-lg border border-dashed border-border bg-background px-4 py-7 text-center transition-colors hover:border-primary/50 hover:bg-accent/30"
            >
              <div className="flex size-11 items-center justify-center rounded-lg border border-border bg-muted">
                <Upload className="size-5 text-muted-foreground" />
              </div>

              <p className="mt-4 text-sm font-medium text-foreground">
                Choose an archive to upload
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                ZIP, TAR or GZIP
              </p>

              <span className="mt-4 btn-surface bg-card px-3 py-2 text-xs font-medium text-foreground cursor-pointer">
                Browse files
              </span>
            </button>
          ) : (
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="flex min-w-0 items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
                    <FileArchive className="size-4 text-muted-foreground" />
                  </div>

                  <div className="min-w-0">
                    <p className="break-all text-sm font-medium text-foreground">
                      {selectedFile.name}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {getContentType(selectedFile.name)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onRemoveFile}
                  aria-label="Remove selected file"
                  className="shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">File size</span>
                <span className="text-xs font-medium tabular-nums text-foreground">
                  {formatFileSize(selectedFile.size)} ·{" "}
                  {selectedFile.size.toLocaleString("en-US")} bytes
                </span>
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="mt-3 text-xs font-medium text-primary transition-colors hover:text-primary/80"
              >
                Choose another file
              </button>
            </div>
          )}

          {selectedFile && (
            <div data-onboarding="source-upload-checksum" className="space-y-2">
              <div className="flex items-center gap-2">
                <label className="text-xs font-medium text-foreground">
                  SHA-256 checksum
                </label>
              </div>

              <div className="min-h-11 rounded-lg border border-border bg-background px-3 py-3">
                {isCalculating ? (
                  <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                    <LoaderCircle className="size-3.5 animate-spin" />
                    Calculating checksum...
                  </span>
                ) : checksum ? (
                  <p className="break-all font-mono text-[11px] leading-relaxed text-muted-foreground">
                    {checksum}
                  </p>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Checksum unavailable
                  </span>
                )}
              </div>
            </div>
          )}

          <div
            data-onboarding="source-upload-project-root"
            className="space-y-2"
          >
            <label
              htmlFor="project-root"
              className="text-xs font-medium text-foreground"
            >
              Project root
            </label>

            <div className="relative">
              <Folder className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

              <input
                ref={projectRootInputRef}
                id="project-root"
                type="text"
                value={projectRoot}
                onChange={(event) => onProjectRootChange(event.target.value)}
                placeholder="."
                className="h-10 w-full rounded-lg border border-input bg-background pl-9 pr-3 font-mono text-xs text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20"
              />
            </div>

            <p className="text-[11px] leading-relaxed text-muted-foreground">
              Default is &quot;.&quot;. Use a subfolder for monorepos, such as
              apps/storefront.
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              onClick={onCancel}
              className="h-10 w-full text-muted-foreground sm:w-auto cursor-pointer"
            >
              Cancel
            </Button>

            <Button
              type="button"
              data-onboarding="source-upload-submit"
              disabled={!selectedFile || !checksum || isCalculating}
              onClick={onUpload}
              className="h-10 w-full gap-2 sm:w-auto btn-primary cursor-pointer"
            >
              <Upload className="size-4" />
              Upload bundle
            </Button>
          </div>
        </div>
      )}

      {currentStep === "uploaded" && (
        <div className="space-y-6 p-4 sm:p-5">
          <div className="flex flex-col items-center py-6 text-center">
            <div className="flex size-14 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/5">
              <CheckCircle2 className="size-7 text-emerald-500" />
            </div>

            <h3 className="mt-5 text-base font-semibold text-foreground">
              Source bundle uploaded
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Your archive has been uploaded successfully. It is ready for the
              verification request.
            </p>
          </div>

          <div className="space-y-3 rounded-lg border border-border bg-background p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">Bundle ID</span>
              <span className="max-w-[65%] break-all text-right font-mono text-[11px] text-foreground">
                {bundleId}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">Archive</span>
              <span className="max-w-[65%] break-all text-right text-xs text-foreground">
                {selectedFile?.name}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">
                Upload status
              </span>
              <span className="text-xs font-medium text-emerald-500">
                Uploaded
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted-foreground">Uploaded at</span>
              <span className="text-right text-xs text-foreground">
                {uploadedAt}
              </span>
            </div>
          </div>
        </div>
      )}

      {currentStep === "uploading" && (
        <div className="space-y-6 p-5 sm:p-6">
          <div className="flex flex-col items-center py-5 text-center">
            <LoaderCircle className="size-8 animate-spin text-[#52A8FF]" />

            <h2 className="mt-4 text-base font-semibold text-card-foreground">
              Uploading your archive
            </h2>

            <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Your source bundle is being transferred securely.
            </p>
          </div>

          {selectedFile && (
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
                  <FileArchive className="size-5 text-muted-foreground" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-all text-sm font-medium text-foreground">
                    {selectedFile.name}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>

                <span className="shrink-0 rounded-full border border-[#52A8FF]/20 bg-[#52A8FF]/5 px-2.5 py-1 text-[10px] font-medium text-[#52A8FF]">
                  Uploading
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  {uploadStatus}
                </span>
                <span className="text-xs font-semibold tabular-nums text-foreground">
                  {uploadProgress}%
                </span>
              </div>

              <div
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted"
                role="progressbar"
                aria-label="Archive upload progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={uploadProgress}
              >
                <div
                  className="h-full rounded-full bg-[#52A8FF] transition-[width] duration-200 ease-out"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between">
                <span className="text-[11px] text-muted-foreground">
                  {uploadProgress === 100
                    ? "Finalizing upload..."
                    : "Please keep this page open"}
                </span>
                <span className="text-[11px] tabular-nums text-muted-foreground">
                  {formatFileSize(
                    Math.round((selectedFile.size * uploadProgress) / 100),
                  )}{" "}
                  / {formatFileSize(selectedFile.size)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {currentStep === "verifying" && (
        <div className="space-y-6 p-4 sm:p-5">
          <div className="flex flex-col items-center py-6 text-center">
            <div className="flex size-14 items-center justify-center rounded-xl border border-[#52A8FF]/20 bg-[#52A8FF]/5">
              <ShieldCheck className="size-6 text-[#52A8FF]" />
            </div>

            <h3 className="mt-5 text-base font-semibold text-foreground">
              Verification in progress
            </h3>

            <p className="mt-2 max-w-sm text-xs leading-relaxed text-muted-foreground">
              Nixora is validating your source bundle before it becomes
              available for deployment.
            </p>
          </div>

          {selectedFile && (
            <div className="rounded-lg border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">Archive</span>
                <span className="break-all text-right text-xs font-medium text-foreground">
                  {selectedFile.name}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">File size</span>
                <span className="text-xs font-medium text-foreground">
                  {formatFileSize(selectedFile.size)}
                </span>
              </div>

              <div className="mt-3">
                <span className="text-xs text-muted-foreground">
                  SHA-256 checksum
                </span>
                <p className="mt-2 break-all font-mono text-[11px] leading-relaxed text-muted-foreground">
                  {checksum}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="text-xs text-muted-foreground">
                  Project root
                </span>
                <span className="font-mono text-xs text-foreground">
                  {projectRoot || "."}
                </span>
              </div>
            </div>
          )}

          <div className="space-y-3 rounded-lg border border-border bg-background p-4">
            <p className="text-xs font-medium text-foreground">
              Verification checks
            </p>

            {[
              "Archive integrity",
              "Source structure",
              "Checksum validation",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5">
                <LoaderCircle className="size-3.5 animate-spin text-[#52A8FF]" />
                <span className="text-xs text-muted-foreground">{item}</span>
                <span className="ml-auto text-[10px] text-muted-foreground">
                  Pending
                </span>
              </div>
            ))}
          </div>

          {verificationMessage && (
            <p
              role="status"
              className="rounded-lg border border-border bg-background px-3 py-3 text-xs leading-relaxed text-muted-foreground"
            >
              {verificationMessage}
            </p>
          )}
        </div>
      )}
    </Card>
  );
}

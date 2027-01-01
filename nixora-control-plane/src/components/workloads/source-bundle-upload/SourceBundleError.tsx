"use client";

import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Folder,
  RefreshCw,
  Upload,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatFileSize, type UploadStep } from "./SourceBundleUpload";

type Props = {
  currentStep: UploadStep;
  selectedFile: File | null;
  checksum: string;
  receivedChecksum: string;
  projectRoot: string;
  maxFileSizeBytes: number;
  onRemoveFile: () => void;
  onStepChange: (step: UploadStep) => void;
  onCorrectProjectRoot: () => void;
  onTryChooseAnother: () => void;
};

export function SourceBundleError({
  currentStep,
  selectedFile,
  checksum,
  receivedChecksum,
  projectRoot,
  maxFileSizeBytes,
  onRemoveFile,
  onStepChange,
  onCorrectProjectRoot,
  onTryChooseAnother,
}: Props) {
  if (
    currentStep !== "too-large" &&
    currentStep !== "storage-unavailable" &&
    currentStep !== "checksum-mismatch" &&
    currentStep !== "project-root-not-found"
  ) {
    return null;
  }

  const isStorageError = currentStep === "storage-unavailable";
  const isProjectRootError = currentStep === "project-root-not-found";
  const isChecksumError = currentStep === "checksum-mismatch";
  const isTooLargeError = currentStep === "too-large";

  return (
    <Card className="min-w-0 overflow-hidden rounded-xl border-border bg-card p-0 shadow-none">
      <div className="space-y-6 p-4 sm:p-5">
        <div className="flex flex-col items-center py-5 text-center sm:py-6">
          {isChecksumError || isProjectRootError || isTooLargeError ? (
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-[#FF6166]/20 bg-[#FF6166]/[0.06]">
              <X className="size-7 text-[#FF6166]" />
            </div>
          ) : isStorageError ? (
            <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border border-[#F5A524]/20 bg-[#F5A524]/[0.06]">
              <Clock className="size-7 text-[#F5A524]" />
            </div>
          ) : null}

          {isStorageError && (
            <>
              <h3 className="mt-5 text-base font-semibold text-foreground">
                Upload didn&apos;t start
              </h3>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
                Storage is temporarily unavailable. Your selection is kept;
                nothing was stored.
              </p>
            </>
          )}

          {isProjectRootError && (
            <>
              <h3 className="mt-5 text-base font-semibold text-foreground">
                Project root not found in the archive.
              </h3>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
                apps/store doesn&apos;t exist in this archive. Correct the project
                root or choose another archive.
              </p>
            </>
          )}

          {isChecksumError && (
            <>
              <h3 className="mt-5 text-base font-semibold text-foreground">
                The uploaded file doesn&apos;t match its checksum.
              </h3>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
                Upload the archive again. Nothing from this attempt will be
                used.
              </p>
            </>
          )}

          {isTooLargeError && (
            <>
              <h3 className="mt-5 text-base font-semibold text-foreground">
                This archive is too large
              </h3>
              <p className="mt-2 max-w-md text-xs leading-relaxed text-muted-foreground">
                Reduce the archive size and choose it again.
              </p>
            </>
          )}
        </div>

        {isStorageError && selectedFile && (
          <div className="space-y-4 rounded-lg border border-border bg-background p-4">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">
                Selected file
              </span>
              <span className="break-all text-left text-xs font-medium text-foreground sm:max-w-[65%] sm:text-right">
                {selectedFile.name}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">File size</span>
              <span className="text-xs font-medium text-foreground">
                {formatFileSize(selectedFile.size)}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">
                Upload status
              </span>
              <span className="text-xs font-medium text-[#F5A524]">
                Not uploaded
              </span>
            </div>
          </div>
        )}

        {isProjectRootError && selectedFile && (
          <div className="space-y-4 rounded-lg border border-border bg-background p-4">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">Archive</span>
              <span className="break-all text-left text-xs font-medium text-foreground sm:max-w-[65%] sm:text-right">
                {selectedFile.name}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">File size</span>
              <span className="text-xs font-medium text-foreground">
                {formatFileSize(selectedFile.size)}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">
                Project root
              </span>
              <span className="break-all font-mono text-xs text-[#FF6166] sm:max-w-[65%] sm:text-right">
                {projectRoot}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">
                Verification status
              </span>
              <span className="text-xs font-medium text-[#FF6166]">
                Not found
              </span>
            </div>
          </div>
        )}

        {isChecksumError && (
          <div className="space-y-4 rounded-lg border border-border bg-background p-4">
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-4">
              <span className="text-xs text-muted-foreground">
                Expected checksum
              </span>
              <p className="min-w-0 break-all font-mono text-[11px] leading-relaxed text-foreground sm:text-right">
                {checksum}
              </p>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-4">
              <span className="text-xs text-muted-foreground">
                Received checksum
              </span>
              <p className="min-w-0 break-all font-mono text-[11px] leading-relaxed text-[#FF6166] sm:text-right">
                {receivedChecksum}
              </p>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">
                Verification status
              </span>
              <span className="text-xs font-medium text-[#FF6166]">
                Mismatch
              </span>
            </div>
          </div>
        )}

        {isTooLargeError && selectedFile && (
          <div className="space-y-4 rounded-lg border border-border bg-background p-4">
            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">
                Selected file
              </span>
              <span className="break-all text-left text-xs font-medium text-foreground sm:max-w-[65%] sm:text-right">
                {selectedFile.name}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">File size</span>
              <span className="text-xs font-medium text-red-500">
                {formatFileSize(selectedFile.size)}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <span className="text-xs text-muted-foreground">
                Maximum allowed
              </span>
              <span className="text-xs font-medium text-foreground">
                {formatFileSize(maxFileSizeBytes)}
              </span>
            </div>
          </div>
        )}

        <div className="flex items-start gap-2.5 rounded-lg border border-red-500/20 bg-red-500/[0.05] px-3 py-3">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-red-500" />
          <p className="text-xs leading-relaxed text-muted-foreground">
            {isStorageError &&
              "This is a UI preview of a storage error. The actual message will be based on the backend upload API response."}

            {isProjectRootError &&
              "This is a UI preview. The actual project root validation and error details will come from the backend."}

            {isChecksumError &&
              "This is a UI preview. The received checksum is a sample value. Actual checksum comparison and error details will come from the backend."}

            {isTooLargeError &&
              "This size limit is temporary for the UI preview. The actual maximum upload size will be determined by the backend."}
          </p>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={onRemoveFile}
            className="h-10 w-full gap-2 text-muted-foreground sm:w-auto"
          >
            <ArrowLeft className="size-4" />
            {isStorageError
              ? "Choose another file"
              : isProjectRootError || isChecksumError
                ? "Choose another archive"
                : "Back"}
          </Button>

          {isStorageError && (
            <Button
              type="button"
              onClick={() => onStepChange("uploading")}
              className="h-10 w-full gap-2 btn-surface sm:w-auto cursor-pointer"
            >
              <RefreshCw className="size-4" />
              Retry upload
            </Button>
          )}

          {isProjectRootError && (
            <Button
              type="button"
              onClick={onCorrectProjectRoot}
              className="h-10 w-full gap-2 btn-surface cursor-pointer sm:w-auto"
            >
              <Folder className="size-4" />
              Correct project root
            </Button>
          )}

          {isChecksumError && (
            <Button
              type="button"
              onClick={() => onStepChange("uploading")}
              className="h-10 w-full gap-2 btn-surface cursor-pointer sm:w-auto"
            >
              <Upload className="size-4" />
              Upload again
            </Button>
          )}

          {isTooLargeError && (
            <Button
              type="button"
              onClick={onTryChooseAnother}
              className="h-10 w-full gap-2 btn-surface cursor-pointer sm:w-auto"
            >
              <Upload className="size-4" />
              Choose another file
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}

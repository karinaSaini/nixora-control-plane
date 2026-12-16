"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Info,
  XCircle,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export type DeploymentFailure = {
  code: string;
  title: string;
  message: string;
  severity: "error" | "warning";
  actor: string;
  attempt: number;
  timestamp: string;
  errorDetails: string;
  failedStage: "analyze" | "build" | "deploy";
  firstErrorFromLogs?: string;
  likelyCauses: string[];
  suggestedFixes: string[];
  note?: string;
  guidanceOnly?: boolean;
  guideUrl?: string;
  supportDetails?: {
    requestId?: string;
    traceId?: string;
    provider?: string;
    additionalInfo?: string;
    categorySeverity?: string;
    catalog?: string;
    support?: string;
  };
};

type DeploymentFailurePanelProps = {
  failure: DeploymentFailure;
  onViewLogs: () => void;
  onCreateDeployment: () => void;
};

export function DeploymentFailurePanel({
  failure,
  onViewLogs,
  onCreateDeployment,
}: DeploymentFailurePanelProps) {
  const [supportOpen, setSupportOpen] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const isWarning = failure.severity === "warning";

  const borderColor = isWarning
    ? "border-[#9A5B00] dark:border-[#F5A524]"
    : "border-[#C0262D] dark:border-[#FF6166]";

  const copyErrorCode = async () => {
    try {
      await navigator.clipboard.writeText(failure.code);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      setCopiedCode(false);
    }
  };

  return (
    <Card
      className={`w-full min-w-0 overflow-hidden rounded-lg border ${borderColor} bg-card text-card-foreground shadow-none`}
    >
      <CardContent className="space-y-4 p-4 sm:p-5">
        {/* Failure header */}
        <div className="flex min-w-0 items-start gap-3">
          <div className="mt-0.5 flex shrink-0 items-center justify-center">
            {isWarning ? (
              <AlertTriangle className="size-5 text-[#F5A524]" />
            ) : (
              <XCircle className="size-5 text-[#C0262D] dark:text-[#FF6166]" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            {/* Title and guidance label */}
            <div className="flex min-w-0 flex-wrap items-start justify-between gap-2">
              <h2 className="min-w-0 flex-1 text-sm font-semibold leading-5 text-foreground sm:text-base">
                {failure.title}
              </h2>

              {failure.guidanceOnly !== false && (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
                  <Info className="size-3 text-muted-foreground" />
                  Guidance only
                </span>
              )}
            </div>

            {/* Error code and copy action */}
            <div className="mt-2 flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5">
              <code className="min-w-0 break-all text-[11px] font-medium text-muted-foreground">
                {failure.code}
              </code>

              <button
                type="button"
                onClick={copyErrorCode}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-[11px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                aria-label="Copy error code"
              >
                {copiedCode ? (
                  <Check className="size-3.5" />
                ) : (
                  <Copy className="size-3.5" />
                )}
                {copiedCode ? "Copied" : "Copy code"}
              </button>
            </div>

            {/* Failure metadata */}
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] leading-5 text-muted-foreground">
              {failure.code === "FRONTEND_BUILD_UNAVAILABLE" ? (
                <span className="font-mono">
                  {failure.actor} · attempt {failure.attempt}
                </span>
              ) : (
                <>
                  <span>{failure.actor}</span>
                  <span>Attempt {failure.attempt}</span>
                  {failure.timestamp && <span>{failure.timestamp}</span>}
                </>
              )}
            </div>

            {/* Description */}
            <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">
              {failure.message}
            </p>
          </div>
        </div>

        {/* Error details */}
        <div className="min-w-0 rounded-md border border-border bg-muted/30 p-3 sm:p-3.5">
          <span className="text-[10px] font-semibold tracking-wide text-muted-foreground">
            ERROR
          </span>

          <p className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">
            {failure.errorDetails}
          </p>
        </div>

        {/* First error from logs */}
        {failure.firstErrorFromLogs && (
          <div className="min-w-0">
            <h3 className="mb-2 text-[10px] font-semibold tracking-wide text-muted-foreground">
              FIRST ERROR FROM LOGS
            </h3>

            <pre className="max-w-full overflow-x-auto rounded-md border border-border bg-muted/50 p-3 font-mono text-[11px] leading-5 text-card-foreground sm:p-3.5">
              <code>{failure.firstErrorFromLogs}</code>
            </pre>
          </div>
        )}

        {/* Likely causes */}
        <div className="min-w-0">
          <h3 className="mb-2 text-xs font-semibold text-card-foreground sm:text-sm">
            Likely causes
          </h3>

          <ul className="space-y-2">
            {failure.likelyCauses.map((cause, index) => (
              <li
                key={index}
                className="flex min-w-0 items-start gap-2.5 text-xs leading-5 text-muted-foreground sm:text-sm"
              >
                <span className="mt-1.75 size-1 shrink-0 rounded-full bg-muted-foreground" />
                <span className="min-w-0">{cause}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Suggested fixes */}
        <div className="min-w-0">
          <h3 className="mb-2 text-xs font-semibold text-card-foreground sm:text-sm">
            Suggested fixes
          </h3>

          <ol className="space-y-2">
            {failure.suggestedFixes.map((fix, index) => (
              <li
                key={index}
                className="flex min-w-0 items-start gap-2.5 text-xs leading-5 text-muted-foreground sm:text-sm"
              >
                <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-border text-[10px] font-medium text-card-foreground">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1">{fix}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Informational note */}
        {failure.note && (
          <div className="flex min-w-0 items-start gap-2">
            <Info className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            <p className="min-w-0 text-xs leading-5 text-muted-foreground sm:text-sm">
              {failure.note}
            </p>
          </div>
        )}

        {/* Bottom actions */}
        <div className="flex flex-wrap items-center gap-2.5 pt-1">
          {failure.code !== "FRONTEND_BUILD_UNAVAILABLE" && (
            <Button
              type="button"
              size="sm"
              onClick={onViewLogs}
              className="h-10 btn-surface cursor-pointer"
            >
              View logs
            </Button>
          )}

          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onCreateDeployment}
            className={`h-10 cursor-pointer ${
              failure.code === "FRONTEND_BUILD_UNAVAILABLE"
                ? "btn-surface"
                : "btn-primary"
            }`}
          >
            Create new deployment
          </Button>

          {failure.guideUrl && (
            <a
              href={failure.guideUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-[#A78BFA] transition-colors hover:bg-[#A78BFA]/10 hover:text-[#A78BFA]"
            >
              Read the guide
              <ExternalLink className="size-3" />
            </a>
          )}
        </div>

        {/* Support details */}
        {failure.supportDetails && (
          <div className=" pt-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-expanded={supportOpen}
              onClick={() => setSupportOpen((current) => !current)}
              className="h-8 w-full justify-between rounded-md px-2 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              Support details
              {supportOpen ? (
                <ChevronUp className="size-3.5" />
              ) : (
                <ChevronDown className="size-3.5" />
              )}
            </Button>

            {supportOpen && (
              <div className="mt-2 grid grid-cols-1 gap-x-6 gap-y-2 rounded-md border border-border bg-muted/30 p-3 sm:grid-cols-2">
                {failure.supportDetails.requestId && (
                  <div className="min-w-0">
                    <span className="block text-[10px] text-muted-foreground">
                      Request ID
                    </span>
                    <code className="break-all text-[11px] text-card-foreground">
                      {failure.supportDetails.requestId}
                    </code>
                  </div>
                )}

                {failure.supportDetails.traceId && (
                  <div className="min-w-0">
                    <span className="block text-[10px] text-muted-foreground">
                      Trace ID
                    </span>
                    <code className="break-all text-[11px] text-card-foreground">
                      {failure.supportDetails.traceId}
                    </code>
                  </div>
                )}

                {failure.supportDetails.categorySeverity && (
                  <div className="min-w-0">
                    <span className="block text-[10px] text-muted-foreground">
                      Category · severity
                    </span>
                    <span className="text-xs text-card-foreground">
                      {failure.supportDetails.categorySeverity}
                    </span>
                  </div>
                )}

                {failure.supportDetails.catalog && (
                  <div className="min-w-0">
                    <span className="block text-[10px] text-muted-foreground">
                      Catalog
                    </span>
                    <code className="break-all text-[11px] text-card-foreground">
                      {failure.supportDetails.catalog}
                    </code>
                  </div>
                )}

                {failure.supportDetails.provider && (
                  <div className="min-w-0">
                    <span className="block text-[10px] text-muted-foreground">
                      Provider
                    </span>
                    <span className="text-xs text-card-foreground">
                      {failure.supportDetails.provider}
                    </span>
                  </div>
                )}

                {failure.supportDetails.additionalInfo && (
                  <p className="text-xs leading-5 text-muted-foreground sm:col-span-2">
                    {failure.supportDetails.additionalInfo}
                  </p>
                )}

                {failure.supportDetails.support && (
                  <div className="border-t border-border/60 pt-2 sm:col-span-2">
                    <span className="mb-0.5 block text-[10px] font-medium text-foreground">
                      Support
                    </span>
                    <p className="text-xs leading-5 text-muted-foreground">
                      {failure.supportDetails.support}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

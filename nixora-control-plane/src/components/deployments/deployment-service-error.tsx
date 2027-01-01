"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Copy,
  Info,
  RefreshCw,
} from "lucide-react";

const ERROR_CODE = "SERVICE_UNAVAILABLE";

export function DeploymentServiceError() {
  const [copied, setCopied] = useState(false);
  const [showSupport, setShowSupport] = useState(false);
  const [retryRequested, setRetryRequested] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ERROR_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      role="alert"
      className="mb-5 rounded-lg border border-[#D99A32] bg-background p-4 text-foreground dark:border-[#D99A32] dark:bg-background dark:text-foreground sm:p-5"
    >
      {/* Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="size-4 shrink-0 text-[#D99A32]" />

          <h2 className="text-[14px] font-semibold">
            Deployments are temporarily unavailable
          </h2>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full border border-current/30 px-2 py-1 text-[10px] font-medium">
          <Info className="size-3" />
          Guidance only
        </span>
      </div>

      {/* Error code */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px]">
        <span className="rounded bg-black/5 px-2 py-1 font-mono text-muted-foreground dark:bg-white/5">
          503 · {ERROR_CODE}
        </span>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 text-muted-foreground transition-colors hover:text-foreground"
        >
          {copied ? (
            <>
              <Check className="size-3" />
              Copied
            </>
          ) : (
            <>
              <Copy className="size-3" />
              Copy code
            </>
          )}
        </button>
      </div>

      {/* Endpoint */}
      <p className="mt-3 font-mono text-[11px] text-muted-foreground">
        POST /v1/deployments
      </p>

      {/* Description */}
      <p className="mt-3 text-xs leading-relaxed text-foreground">
        Nixora couldn&apos;t reach a service it needs to create the deployment.
        Nothing was created.
      </p>

      {/* Error */}
      <div className="mt-4 grid gap-1 sm:grid-cols-[78px_minmax(0,1fr)]">
        <span className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          Error
        </span>

        <p className="font-mono text-[11px] text-muted-foreground">
          Service temporarily unavailable.
        </p>
      </div>

      {/* Likely causes */}
      <div className="mt-4">
        <p className="mb-1 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          Likely causes
        </p>

        <ul className="list-disc space-y-1 pl-4 text-xs text-foreground">
          <li>A short service interruption</li>
          <li>Planned maintenance</li>
        </ul>
      </div>

      {/* Suggested fixes */}
      <div className="mt-4">
        <p className="mb-2 text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
          Suggested fix steps
        </p>

        <div className="space-y-2 text-xs leading-relaxed text-foreground">
          <div className="flex items-start gap-2">
            <span className="flex size-4 shrink-0 items-center justify-center rounded bg-black/5 text-[10px] font-medium dark:bg-white/10">
              1
            </span>
            <p>Keep this page open. Your source and options are kept.</p>
          </div>

          <div className="flex items-start gap-2">
            <span className="flex size-4 shrink-0 items-center justify-center rounded bg-black/5 text-[10px] font-medium dark:bg-white/10">
              2
            </span>
            <p>
              Select Retry. The request reuses its Idempotency-Key, so it won&apos;t
              create a duplicate.
            </p>
          </div>
        </div>
      </div>

      {/* Retry information */}
      <div className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-muted-foreground">
        <RefreshCw className="mt-0.5 size-3 shrink-0 text-[#3B82F6]" />

        <p>
          The API marked this request as retryable. Nothing retries until you
          select Retry.
        </p>
      </div>

      {/* Retry action */}
      <div className="mt-3">
        <button
          type="button"
          onClick={() => setRetryRequested(true)}
          className="inline-flex h-9 items-center gap-1  px-3 text-xs btn-primary cursor-pointer "
        >
          <RefreshCw className="size-3.5" />
          Retry
        </button>

        {retryRequested && (
          <p className="mt-2 text-[11px] text-muted-foreground">
            Retry action is a UI preview. API integration is pending.
          </p>
        )}
      </div>

      {/* Support details */}
      <div className="mt-3  pt-3">
        <button
          type="button"
          onClick={() => setShowSupport((previous) => !previous)}
          aria-expanded={showSupport}
          className="flex cursor-pointer items-center gap-2 text-xs text-[#6D28D9] transition-colors hover:opacity-90 dark:text-[#B4A0FF]"
        >
          <ChevronDown
            className={`size-3.5 transition-transform ${
              showSupport ? "rotate-180" : ""
            }`}
          />
          Support details
        </button>

        {showSupport && (
          <div className="mt-3 space-y-3 rounded-md border border-current/15 bg-black/3 p-3 text-[11px] dark:bg-white/3">
            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">Request ID</span>
              <span className="font-mono text-foreground">req_8f21c0</span>
            </div>

            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">Trace ID</span>
              <span className="font-mono text-foreground">trc_51a9e2</span>
            </div>

            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">Category · Severity</span>
              <span className="font-mono text-foreground">
                service · warning
              </span>
            </div>

            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">Catalog</span>
              <span className="font-mono text-foreground">
                deployment-advice-v1 · schema 1
              </span>
            </div>

            <div className="flex flex-wrap justify-between gap-2">
              <span className="text-muted-foreground">Support</span>
              <span className="max-w-[75%] text-right leading-relaxed text-foreground">
                If it keeps failing, contact support with the request ID.
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

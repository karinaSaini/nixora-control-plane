"use client";

import { useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  CircleDashed,
  File,
  LoaderCircle,
  ShieldAlert,
  ShieldCheck,
  Ban,
  Copy,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

// ============================================================
// 1. SECURITY CHECK STATUS TYPES
// ============================================================

export type SecurityCheckStatus =
  | "queued"
  | "running"
  | "passed"
  | "warnings"
  | "blocked"
  | "unavailable"
  | "skipped"
  | "report_only";

type DeploymentSecurityChecksProps = {
  status: SecurityCheckStatus;
  isDeploymentFailed?: boolean;
};

type SecurityCheckConfig = {
  label: string;
  icon: LucideIcon;
  badge: string;
  message: string;
  policy: string;
  duration: string;
  truncated: string;
  scanned: string;
};

// ============================================================
// 2. SCAN DATA
// ============================================================

const scanDetails = {
  scanner: "client-bundle-secrets-v1 · allowlist-2026-11-30",
  scanned: "1,284 files · 18.6 MB (37 files · 41.2 MB skipped)",
};

const unavailableErrorCode = "CLIENT_BUNDLE_SCAN_UNAVAILABLE";

// ============================================================
// 3. SECURITY FINDINGS DATA
// ============================================================

const findings = [
  {
    severity: "High",
    name: "aws-access-key-id",
    confidence: "high",
    file: "dist/assets/index-4f9c1a.js:1",
    description: "Matches the format of a known credential type.",
    detector: "known-token",
    fingerprint: "fp_9c2e…41a7",
  },
  {
    severity: "Medium",
    name: "generic-api-key-assignment",
    confidence: "medium",
    file: "dist/assets/config-77b0.js:12",
    description: "Looks like a value assigned to a key, token or secret name.",
    detector: "credential-assignment",
    fingerprint: "fp_31bd…0e9c",
  },
  {
    severity: "Low",
    name: "high-entropy-string",
    confidence: "low",
    file: "dist/assets/vendor-21ad.js:3",
    description:
      "A long random-looking string. It may be harmless, for example a hash.",
    detector: "entropy",
    fingerprint: "fp_e05f…9b22",
  },
];

// ============================================================
// 4. REPORT-ONLY FINDING DATA
// ============================================================

const reportOnlyFinding = {
  severity: "High",
  name: "stripe-secret-key",
  confidence: "high",
  file: "dist/assets/checkout-0c1e.js:1",
  description: "Matches the format of a known credential type.",
  detector: "known-token",
  fingerprint: "fp_5a10…77fe",
};

// ============================================================
// 5. REMEDIATION DATA
// ============================================================

const remediationSteps = [
  "Remove the credential from client code.",
  "Rotate or revoke it if it may have been exposed.",
  "Move server-only values to a secure backend.",
  "Upload a new bundle and create a new deployment.",
];

// ============================================================
// 6. SHARED SCAN DETAIL ROWS
// ============================================================

const detailRows = (
  policy: string,
  duration: string,
  truncated: string,
  scanned: string,
) => [
  { label: "Scanner / allowlist", value: scanDetails.scanner },
  { label: "Policy", value: policy },
  { label: "Scanned", value: scanned },
  { label: "Duration · truncated", value: `${duration} · ${truncated}` },
];

// ============================================================
// 7. FINDING CARD COMPONENT
// Used by Warnings, Blocked and Report-only states
// ============================================================

type Finding = (typeof findings)[number];

function FindingCard({ finding }: { finding: Finding }) {
  const isHigh = finding.severity === "High";
  const isMedium = finding.severity === "Medium";

  const styles = isHigh
    ? {
        border: "border-destructive/50",
        badge: "border-destructive/20 bg-destructive/10 text-destructive",
      }
    : isMedium
      ? {
          border: "border-border",
          badge: "border-border bg-muted text-muted-foreground",
        }
      : {
          border: "border-border",
          badge: "border-border bg-muted text-muted-foreground",
        };

  return (
    <div
      className={`w-full min-w-0 space-y-3 overflow-hidden rounded-lg border bg-background p-3.5 sm:p-4 ${styles.border}`}
    >
      {/* Finding severity and name */}
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Badge
          variant="outline"
          className={`h-6 shrink-0 rounded-md px-2 text-[11px] ${styles.badge}`}
        >
          <AlertTriangle className="mr-1 size-3" />
          {finding.severity}
        </Badge>

        <span className="min-w-0 break-all font-mono text-xs font-medium text-foreground">
          {finding.name}
        </span>

        <span className="max-w-full break-all rounded bg-muted px-2 py-1 font-mono text-[10px] text-muted-foreground">
          confidence {finding.confidence}
        </span>
      </div>

      {/* Finding file location */}
      <div className="flex min-w-0 items-start gap-2">
        <File className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />

        <span className="min-w-0 break-all font-mono text-xs leading-relaxed text-foreground">
          {finding.file}
        </span>
      </div>

      {/* Finding description */}
      <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
        {finding.description}
      </p>

      {/* Detector and fingerprint */}
      <p className="break-all font-mono text-[11px] leading-relaxed text-muted-foreground">
        detector {finding.detector} · fingerprint {finding.fingerprint}
      </p>
    </div>
  );
}

// ============================================================
// 8. REMEDIATION COMPONENT
// Used by Warnings, Blocked and Report-only states
// ============================================================

function Remediation() {
  return (
    <div className="min-w-0 space-y-3">
      <p className="text-[11px] font-medium tracking-wide text-muted-foreground">
        SUGGESTED REMEDIATION
      </p>

      <ol className="space-y-2.5">
        {remediationSteps.map((step, index) => (
          <li key={step} className="flex min-w-0 items-start gap-2.5">
            <span className="flex size-5 shrink-0 items-center justify-center rounded bg-muted font-mono text-[10px] text-muted-foreground">
              {index + 1}
            </span>

            <span className="min-w-0 wrap-break-word text-sm leading-relaxed text-foreground">
              {step}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

// ============================================================
// 9. SCAN DETAILS COMPONENT
// Expandable scanner, policy and scan metadata
// ============================================================

function ScanDetails({
  policy,
  duration,
  truncated,
  scanned,
  defaultOpen = false,
}: {
  policy: string;
  duration: string;
  truncated: string;
  scanned: string;
  defaultOpen?: boolean;
}) {
  const [detailsOpen, setDetailsOpen] = useState(defaultOpen);

  const rows = detailRows(policy, duration, truncated, scanned);

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-lg border border-border bg-card">
      {/* Scan details toggle */}
      <Button
        type="button"
        variant="ghost"
        onClick={() => setDetailsOpen((current) => !current)}
        aria-expanded={detailsOpen}
        className="flex h-auto min-h-11 w-full items-center justify-between gap-3 rounded-none px-3.5 py-3 text-left hover:bg-muted/50 sm:px-4 cursor-pointer"
      >
        <span className="text-xs font-medium text-[#7D57EF] dark:text-[#A78BFA]">
          Scan details
        </span>

        {detailsOpen ? (
          <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
        ) : (
          <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
        )}
      </Button>

      {/* Expanded scan metadata */}
      {detailsOpen && (
        <div className="border-t border-border px-3.5 sm:px-4">
          {rows.map((item) => (
            <div
              key={item.label}
              className="grid min-w-0 grid-cols-1 gap-1.5 border-b border-border py-3 last:border-0 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:items-start sm:gap-4"
            >
              <p className="text-xs text-muted-foreground">{item.label}</p>

              <p className="min-w-0 break-all text-xs leading-relaxed text-foreground sm:text-right">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============================================================
// 10. EXCEPTION NOTE COMPONENT
// ============================================================

function ExceptionNote() {
  return (
    <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
      Exceptions are managed in the audited server allowlist — there’s no
      dismiss action here.
    </p>
  );
}

// ============================================================
// 11. SCAN METRICS COMPONENT
// ============================================================

function ScanMetrics({
  high,
  medium,
  low,
}: {
  high: number;
  medium: number;
  low: number;
}) {
  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2.5">
      <span className="text-sm text-muted-foreground">
        <strong className="mr-1.5 text-base font-semibold text-foreground">
          {high}
        </strong>
        High
      </span>

      <span className="text-sm text-muted-foreground">
        <strong className="mr-1.5 text-base font-semibold text-foreground">
          {medium}
        </strong>
        Medium
      </span>

      <span className="text-sm text-muted-foreground">
        <strong className="mr-1.5 text-base font-semibold text-foreground">
          {low}
        </strong>
        Low
      </span>

      <span className="wrap-break-word text-xs text-muted-foreground">
        1,284 files scanned · 37 skipped
      </span>
    </div>
  );
}

// ============================================================
// 12. SECURITY STATUS CONFIGURATION
// All 8 states are managed here.
// Backend status can map directly to these keys.
// ============================================================

const statusConfig: Record<SecurityCheckStatus, SecurityCheckConfig> = {
  queued: {
    label: "Queued",
    icon: CircleDashed,
    badge: "border-border bg-muted text-muted-foreground",
    message: "Runs after the build, before anything is published.",
    policy: "block · publish",
    duration: "—",
    truncated: "—",
    scanned: scanDetails.scanned,
  },

  running: {
    label: "Running",
    icon: LoaderCircle,
    badge: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    message: "Scanning client-visible files. Publishing waits for the result.",
    policy: "block · publish",
    duration: "—",
    truncated: "—",
    scanned: scanDetails.scanned,
  },

  passed: {
    label: "Passed",
    icon: ShieldCheck,
    badge:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    message:
      "No credential patterns were found in client-visible files. A scan can’t prove a bundle is free of secrets.",
    policy: "block · publish",
    duration: "3.4 s",
    truncated: "no",
    scanned: scanDetails.scanned,
  },

  warnings: {
    label: "Warnings",
    icon: AlertTriangle,
    badge:
      "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    message:
      "Lower-confidence matches were found. Publishing continued under the block policy — review them.",
    policy: "block · publish",
    duration: "3.4 s",
    truncated: "no",
    scanned: scanDetails.scanned,
  },

  report_only: {
    label: "Report-only warning",
    icon: AlertTriangle,
    badge:
      "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    message:
      "A high-severity match was found. Publishing continued because this staging workload uses the report-only policy.",
    policy: "report · allow",
    duration: "3.4 s",
    truncated: "no",
    scanned: scanDetails.scanned,
  },

  blocked: {
    label: "Blocked",
    icon: ShieldAlert,
    badge: "border-destructive/20 bg-destructive/10 text-destructive",
    message:
      "A high-confidence credential pattern was found. The artifact was not published.",
    policy: "block · block",
    duration: "3.4 s",
    truncated: "no",
    scanned: scanDetails.scanned,
  },

  unavailable: {
    label: "Unavailable",
    icon: CircleDashed,
    badge: "border-border bg-muted text-muted-foreground",
    message:
      "The scan couldn’t complete, so the artifact was not published. This is not the same as finding nothing.",
    policy: "block · block",
    duration: "120 s limit reached",
    truncated: "—",
    scanned: scanDetails.scanned,
  },

  skipped: {
    label: "Skipped",
    icon: Ban,
    badge: "border-border bg-muted text-muted-foreground",
    message:
      "This SSR build declares no public asset directory, so there was nothing to scan. This isn’t a passed scan.",
    policy: "block · publish",
    duration: "—",
    truncated: "—",
    scanned: "0 files · no public asset directory",
  },
};

// ============================================================
// 13. MAIN SECURITY CHECKS COMPONENT
// ============================================================

export function DeploymentSecurityChecks({
  status,
  isDeploymentFailed = false,
}: DeploymentSecurityChecksProps) {
  // Get the configuration for the current status.
  const config = statusConfig[status];

  const StatusIcon = config.icon;

  // ----------------------------------------------------------
  // State flags
  // ----------------------------------------------------------

  const isRunning = status === "running";
  const isQueued = status === "queued";
  const isPassed = status === "passed";
  const isWarnings = status === "warnings";
  const isReportOnly = status === "report_only";
  const isBlocked = status === "blocked";
  const isUnavailable = status === "unavailable";
  const isSkipped = status === "skipped";

  // ----------------------------------------------------------
  // New UI states
  // ----------------------------------------------------------

  const [copied, setCopied] = useState(false);
  const [supportDetailsOpen, setSupportDetailsOpen] = useState(false);

  // Extra information appears ONLY when deployment has failed.
  const showFailureExtras = isDeploymentFailed && (isUnavailable || isBlocked);

  // ----------------------------------------------------------
  // Findings visibility
  // ----------------------------------------------------------

  const showFindings = isWarnings || isBlocked || isReportOnly;

  // ----------------------------------------------------------
  // Severity metrics
  // ----------------------------------------------------------

  const high = isBlocked || isReportOnly ? 1 : 0;
  const medium = isWarnings || isBlocked || isReportOnly ? 1 : 0;
  const low = isWarnings || isReportOnly ? 1 : 0;

  // ==========================================================
  // MAIN CARD
  // ==========================================================

  return (
    <Card
      className={`w-full min-w-0 gap-0 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-none ${
        isBlocked ? "border-destructive/50" : "border-border"
      }`}
    >
      <CardHeader className="space-y-2 px-4 py-3.5 sm:px-5 sm:py-4">
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <ShieldCheck className="size-4 shrink-0 text-foreground" />

            <CardTitle className="text-sm font-semibold">
              Security checks
            </CardTitle>
          </div>

          <Badge
            variant="outline"
            className={`shrink-0 gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.badge}`}
          >
            <StatusIcon
              className={`size-3.5 shrink-0 ${isRunning ? "animate-spin" : ""}`}
            />

            {config.label}
          </Badge>
        </div>

        <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
          Client-bundle secret scan · client-bundle-secrets-v1
        </p>
      </CardHeader>

      <CardContent className="min-w-0 space-y-4 p-4 sm:p-5">
        <p className="wrap-break-word text-sm leading-relaxed text-foreground">
          {config.message}
        </p>

        {/* NEW: Only for failed deployments */}
        {showFailureExtras && (
          <div className="min-w-0 space-y-3">
            {isUnavailable && (
              <div className="flex min-w-0 flex-wrap items-center gap-2">
                <code className="min-w-0 break-all rounded-md border border-border bg-muted px-2.5 py-1.5 font-mono text-xs text-foreground">
                  {unavailableErrorCode}
                </code>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(unavailableErrorCode);
                      setCopied(true);
                    } catch {
                      setCopied(false);
                    }
                  }}
                  className="h-8 shrink-0 gap-1.5 text-xs"
                >
                  <Copy className="size-3.5" />
                  {copied ? "Copied" : "Copy code"}
                </Button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="rounded-full border-[#7D57EF]/20 bg-[#7D57EF]/5 text-[#7D57EF] dark:text-[#A78BFA]"
              >
                Guided only
              </Badge>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              {isUnavailable
                ? "Not retryable. Create a new deployment after reducing the output."
                : "Not retryable. Remove the detected credential and create a new deployment."}
            </p>
          </div>
        )}

        {/* NEW: Support details only for failed deployments */}
        {showFailureExtras && (
          <div className="overflow-hidden rounded-lg border border-border">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setSupportDetailsOpen((current) => !current)}
              aria-expanded={supportDetailsOpen}
              className="flex h-auto min-h-11 w-full items-center justify-between gap-3 rounded-none px-3.5 py-3 text-left hover:bg-muted/50 sm:px-4"
            >
              <span className="text-xs font-medium text-[#7D57EF] dark:text-[#A78BFA]">
                Support details · request and trace IDs
              </span>

              {supportDetailsOpen ? (
                <ChevronUp className="size-4 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
              )}
            </Button>

            {supportDetailsOpen && (
              <div className="space-y-3 border-t border-border px-3.5 py-3.5 sm:px-4">
                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    Request ID
                  </span>
                  <span className="font-mono text-xs text-foreground">—</span>
                </div>

                <div className="flex flex-wrap justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    Trace ID
                  </span>
                  <span className="font-mono text-xs text-foreground">—</span>
                </div>
              </div>
            )}
          </div>
        )}

        {isRunning && (
          <div className="w-full min-w-0 space-y-3 py-1">
            <div className="h-3 w-2/5 max-w-full animate-pulse rounded-full bg-muted" />
            <div className="h-3 w-1/4 max-w-full animate-pulse rounded-full bg-muted" />
          </div>
        )}

        {(isPassed || showFindings) && (
          <ScanMetrics high={high} medium={medium} low={low} />
        )}

        {showFindings && (
          <div className="min-w-0 space-y-4">
            {isReportOnly ? (
              <FindingCard finding={reportOnlyFinding} />
            ) : (
              (isBlocked ? findings.slice(0, 2) : findings.slice(1)).map(
                (finding) => (
                  <FindingCard key={finding.name} finding={finding} />
                ),
              )
            )}

            <Remediation />
          </div>
        )}

        {!isQueued && !isSkipped && <ExceptionNote />}

        <ScanDetails
          policy={config.policy}
          duration={config.duration}
          truncated={config.truncated}
          scanned={config.scanned}
          defaultOpen={!isQueued && !isRunning}
        />
      </CardContent>
    </Card>
  );
}

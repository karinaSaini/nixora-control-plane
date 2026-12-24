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

import type { ClientBundleScanReport } from "@/lib/api/deployment-steps";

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
  report: ClientBundleScanReport | null;
  isDeploymentFailed?: boolean;
};

type SecurityCheckConfig = {
  label: string;
  icon: LucideIcon;
  badge: string;
  message: string;
};

// ============================================================
// 2. SCAN METADATA
// ============================================================

function formatBytes(bytes?: number): string {
  if (bytes === undefined || !Number.isFinite(bytes)) {
    return "—";
  }

  if (bytes < 1024) {
    return `${bytes} B`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getScanDetails(report: ClientBundleScanReport | null) {
  return {
    scanner: report
      ? `${report.scanner_version ?? "—"} · ${report.allowlist_version ?? "—"}`
      : "—",

    scanned: report
      ? `${report.files_scanned ?? "—"} files · ${formatBytes(report.bytes_scanned)} scanned · ${report.files_skipped ?? "—"} files · ${formatBytes(report.bytes_skipped)} skipped`
      : "—",
  };
}

const unavailableErrorCode = "CLIENT_BUNDLE_SCAN_UNAVAILABLE";

// ============================================================
// 3. BACKEND SECURITY FINDINGS
// ============================================================

type Finding = {
  severity: string;
  name: string;
  confidence: string;
  file: string;
  description: string;
  detector: string;
  fingerprint: string;
};

function mapSecurityFindings(report: ClientBundleScanReport | null): Finding[] {
  return (report?.findings ?? []).map((finding) => ({
    severity:
      finding.severity.charAt(0).toUpperCase() +
      finding.severity.slice(1).toLowerCase(),

    name: finding.rule_id,
    confidence: finding.confidence,

    file:
      finding.line !== null ? `${finding.file}:${finding.line}` : finding.file,

    description: `Detected by ${finding.detector}.`,
    detector: finding.detector,
    fingerprint: finding.fingerprint,
  }));
}

// ============================================================
// 4. REMEDIATION GUIDANCE
// ============================================================

const remediationSteps = [
  "Remove the credential from client code.",
  "Rotate or revoke it if it may have been exposed.",
  "Move server-only values to a secure backend.",
  "Upload a new bundle and create a new deployment.",
];

// ============================================================
// 5. SHARED SCAN DETAIL ROWS
// ============================================================

const detailRows = (
  scanner: string,
  policy: string,
  duration: string,
  truncated: string,
  scanned: string,
) => [
  { label: "Scanner / allowlist", value: scanner },
  { label: "Policy", value: policy },
  { label: "Scanned", value: scanned },
  { label: "Duration", value: duration },
  { label: "Findings truncated", value: truncated },
];

// ============================================================
// 6. FINDING CARD COMPONENT
// ============================================================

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

      <div className="flex min-w-0 items-start gap-2">
        <File className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />

        <span className="min-w-0 break-all font-mono text-xs leading-relaxed text-foreground">
          {finding.file}
        </span>
      </div>

      <p className="wrap-break-word text-xs leading-relaxed text-muted-foreground">
        {finding.description}
      </p>

      <p className="break-all font-mono text-[11px] leading-relaxed text-muted-foreground">
        detector {finding.detector} · fingerprint {finding.fingerprint}
      </p>
    </div>
  );
}

// ============================================================
// 7. REMEDIATION COMPONENT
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
// 8. SCAN DETAILS COMPONENT
// ============================================================

function ScanDetails({
  scanner,
  policy,
  duration,
  truncated,
  scanned,
  defaultOpen = false,
}: {
  scanner: string;
  policy: string;
  duration: string;
  truncated: string;
  scanned: string;
  defaultOpen?: boolean;
}) {
  const [detailsOpen, setDetailsOpen] = useState(defaultOpen);

  const rows = detailRows(scanner, policy, duration, truncated, scanned);

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-lg border border-border bg-card">
      <Button
        type="button"
        variant="ghost"
        onClick={() => setDetailsOpen((current) => !current)}
        aria-expanded={detailsOpen}
        className="flex h-auto min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-none px-3.5 py-3 text-left hover:bg-muted/50 sm:px-4"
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
// 9. EXCEPTION NOTE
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
// 10. SCAN METRICS
// ============================================================

function ScanMetrics({
  high,
  medium,
  low,
  scanned,
}: {
  high: number;
  medium: number;
  low: number;
  scanned: string;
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
        {scanned}
      </span>
    </div>
  );
}

// ============================================================
// 11. SECURITY STATUS CONFIGURATION
// ============================================================

const statusConfig: Record<SecurityCheckStatus, SecurityCheckConfig> = {
  queued: {
    label: "Queued",
    icon: CircleDashed,
    badge: "border-border bg-muted text-muted-foreground",
    message: "The security scan is waiting for the build to complete.",
  },

  running: {
    label: "Running",
    icon: LoaderCircle,
    badge: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    message:
      "Scanning client-visible files. The scan result is being processed.",
  },

  passed: {
    label: "Passed",
    icon: ShieldCheck,
    badge:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    message:
      "No credential patterns were found in client-visible files. A scan cannot prove a bundle is completely free of secrets.",
  },

  warnings: {
    label: "Warnings",
    icon: AlertTriangle,
    badge:
      "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    message:
      "Potential credential patterns were found in client-visible files. Review the findings.",
  },

  report_only: {
    label: "Report-only warning",
    icon: AlertTriangle,
    badge:
      "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    message:
      "Credential patterns were detected. The report-only policy allowed the deployment to continue.",
  },

  blocked: {
    label: "Blocked",
    icon: ShieldAlert,
    badge: "border-destructive/20 bg-destructive/10 text-destructive",
    message: "A credential pattern triggered the blocking policy.",
  },

  unavailable: {
    label: "Unavailable",
    icon: CircleDashed,
    badge: "border-border bg-muted text-muted-foreground",
    message:
      "The security scan could not complete. This is not the same as finding nothing.",
  },

  skipped: {
    label: "Skipped",
    icon: Ban,
    badge: "border-border bg-muted text-muted-foreground",
    message:
      "No declared client asset directory was available for this scan. This is not a passed scan.",
  },
};

// ============================================================
// 12. MAIN SECURITY CHECKS COMPONENT
// ============================================================

export function DeploymentSecurityChecks({
  status,
  report,
  isDeploymentFailed = false,
}: DeploymentSecurityChecksProps) {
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
  // Local UI state
  // ----------------------------------------------------------

  const [copied, setCopied] = useState(false);

  // ----------------------------------------------------------
  // Actual backend report data
  // ----------------------------------------------------------

  const findings = mapSecurityFindings(report);

  const high =
    report?.summary?.high ??
    findings.filter((finding) => finding.severity.toLowerCase() === "high")
      .length;

  const medium =
    report?.summary?.medium ??
    findings.filter((finding) => finding.severity.toLowerCase() === "medium")
      .length;

  const low =
    report?.summary?.low ??
    findings.filter((finding) => finding.severity.toLowerCase() === "low")
      .length;

  const scanDetails = getScanDetails(report);

  const policy = report
    ? `${report.enforcement_mode ?? "—"} · ${report.policy_action ?? "—"}`
    : "—";

  const duration =
    report?.duration_ms != null
      ? `${(report.duration_ms / 1000).toFixed(1)} s`
      : "—";

  const truncated =
    report?.findings_truncated == null
      ? "—"
      : report.findings_truncated
        ? "Yes"
        : "No";

  // ----------------------------------------------------------
  // Visibility rules
  // ----------------------------------------------------------

  const showFailureExtras = isDeploymentFailed && (isUnavailable || isBlocked);

  const showFindings =
    (isWarnings || isBlocked || isReportOnly) && findings.length > 0;

  const showMetrics = report !== null && !isQueued && !isRunning && !isSkipped;

  // ----------------------------------------------------------
  // Dynamic status message
  // ----------------------------------------------------------

  const statusMessage =
    isReportOnly && report?.policy_action !== "report_only"
      ? "Credential patterns were detected. Review the scan findings and policy result."
      : isBlocked && !isDeploymentFailed
        ? "A credential pattern triggered the blocking policy. Check the deployment result for its enforcement outcome."
        : isUnavailable && !isDeploymentFailed
          ? "The security scan could not complete. This is not the same as finding nothing."
          : config.message;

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
          Client-bundle secret scan
        </p>
      </CardHeader>

      <CardContent className="min-w-0 space-y-4 p-4 sm:p-5">
        <p className="wrap-break-word text-sm leading-relaxed text-foreground">
          {statusMessage}
        </p>

        {/* Failed deployment details */}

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

            <p className="text-xs leading-relaxed text-muted-foreground">
              {isUnavailable
                ? "The scan was unavailable, so the deployment could not satisfy the configured scan policy."
                : "The blocking security policy prevented the deployment from proceeding."}
            </p>
          </div>
        )}

        {/* Running state */}

        {isRunning && (
          <div className="w-full min-w-0 space-y-3 py-1">
            <div className="h-3 w-2/5 max-w-full animate-pulse rounded-full bg-muted" />
            <div className="h-3 w-1/4 max-w-full animate-pulse rounded-full bg-muted" />
          </div>
        )}

        {/* Actual severity metrics */}

        {showMetrics && (
          <ScanMetrics
            high={high}
            medium={medium}
            low={low}
            scanned={scanDetails.scanned}
          />
        )}

        {/* Actual backend findings */}

        {showFindings && (
          <div className="min-w-0 space-y-4">
            <div className="space-y-3">
              {findings.map((finding, index) => (
                <FindingCard
                  key={`${finding.fingerprint}-${index}`}
                  finding={finding}
                />
              ))}
            </div>

            {report?.findings_truncated && (
              <p className="text-xs leading-relaxed text-muted-foreground">
                The findings list was truncated by the scanner. The displayed
                findings may not include every detected issue.
              </p>
            )}

            <Remediation />
          </div>
        )}

        {/* Scan exception information */}

        {!isQueued && !isSkipped && <ExceptionNote />}

        {/* Actual scan metadata */}

        <ScanDetails
          scanner={scanDetails.scanner}
          policy={policy}
          duration={duration}
          truncated={truncated}
          scanned={scanDetails.scanned}
          defaultOpen={!isQueued && !isRunning}
        />
      </CardContent>
    </Card>
  );
}

"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Lock, LoaderCircle } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

type DeploymentStatus =
  | "awaiting_approval"
  | "queued"
  | "analyzing"
  | "planning"
  | "building"
  | "scanning"
  | "deploying"
  | "verifying"
  | "success"
  | "failed"
  | "cancelled";

type DeploymentSiteUrlProps = {
  url?: string;
  provider?: string;
  status: DeploymentStatus;
};

const previewUrl = "https://e41b9d2.storefront-meridian.pages.dev";

export function DeploymentSiteUrl({
  url,
  provider = "Cloudflare Pages",
  status,
}: DeploymentSiteUrlProps) {
  const [copied, setCopied] = useState(false);

  const isDeploying = status === "deploying";
  const isVerifying = status === "verifying";
  const isSuccess = status === "success";

  const displayUrl = isVerifying || isSuccess ? (url ?? previewUrl) : url;

  const hasUrl = Boolean(displayUrl) && !isDeploying;
  const canOpenSite = isSuccess && Boolean(displayUrl);

  const copyUrl = async () => {
    if (!displayUrl || !isSuccess) return;

    try {
      await navigator.clipboard.writeText(displayUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const disabledButton = (
    <Button type="button" disabled className="h-9 w-full gap-2">
      <span>Open site</span>
      <ExternalLink className="size-3.5 shrink-0" />
    </Button>
  );

  return (
    <Card className="w-full min-w-0 rounded-lg border border-border bg-card text-card-foreground shadow-none">
      <CardContent className="space-y-4 p-4 sm:p-5">
        {/* Header */}
        <div className="flex min-w-0 items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-foreground">Site URL</h2>

          <span className="max-w-[55%] truncate rounded-md border border-border bg-muted px-2 py-1 font-mono text-[10px] text-muted-foreground sm:text-xs">
            {provider}
          </span>
        </div>

        {/* Deploying */}
        {isDeploying && (
          <div className="space-y-3">
            <div className="flex min-w-0 items-center gap-2">
              <LoaderCircle className="size-4 shrink-0 animate-spin text-[#0062D1] dark:text-[#52A8FF]" />

              <p className="text-sm font-medium text-foreground">
                Verifying the provider URL
              </p>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              Health checks are running. Open site stays disabled until
              verification succeeds.
            </p>

            {disabledButton}
          </div>
        )}

        {/* Verifying / Success */}
        {!isDeploying && hasUrl && (
          <div className="space-y-3">
            <div className="flex min-w-0 items-start gap-2">
              {isSuccess ? (
                <ExternalLink className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
              ) : (
                <LoaderCircle className="mt-0.5 size-4 shrink-0 animate-spin text-[#0062D1] dark:text-[#52A8FF]" />
              )}

              <p className="min-w-0 break-all text-sm font-medium leading-relaxed text-foreground">
                {displayUrl}
              </p>
            </div>

            {isSuccess ? (
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                <span className="font-medium text-(--status-success)">
                  Verified
                </span>
                <span className="text-muted-foreground">·</span>
                <span className="text-muted-foreground">HTTP 200</span>
                <span className="text-muted-foreground">·</span>
                <span className="text-muted-foreground">09:34:53 UTC</span>
              </div>
            ) : (
              <p className="text-xs leading-relaxed text-muted-foreground">
                Health checks are running. Open site stays disabled until
                verification succeeds.
              </p>
            )}

            {canOpenSite ? (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <Button className="btn-primary h-9 w-full gap-2.5">
                  <a
                    href={displayUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 whitespace-nowrap cursor-pointer"
                  >
                    <span>Open site</span>
                    <ExternalLink className="size-3.5 shrink-0" />
                  </a>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={copyUrl}
                  className="h-9 w-full gap-2 btn-surface cursor-pointer "
                >
                  <span>{copied ? "Copied" : "Copy URL"}</span>
                  {copied ? (
                    <Check className="size-3.5 shrink-0 text-(--status-success)" />
                  ) : (
                    <Copy className="size-3.5 shrink-0" />
                  )}
                </Button>
              </div>
            ) : (
              disabledButton
            )}
          </div>
        )}

        {/* URL Not Available */}
        {!isDeploying && !hasUrl && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Lock className="size-4 shrink-0 text-muted-foreground" />

              <p className="text-sm font-medium text-foreground">
                Not available yet
              </p>
            </div>

            <p className="text-xs leading-relaxed text-muted-foreground">
              The URL appears after Cloudflare returns it and health
              verification succeeds.
            </p>

            {disabledButton}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

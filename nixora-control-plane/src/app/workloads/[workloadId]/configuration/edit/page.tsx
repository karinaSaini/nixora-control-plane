"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import ConsoleFooter from "@/components/layout/ConsoleFooter";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

export default function EditConfigurationPage() {
  const params = useParams<{ workloadId: string }>();
  const router = useRouter();

  const workloadName = params.workloadId || "checkout-api";

  const [name, setName] = useState(workloadName);
  const [workloadType, setWorkloadType] = useState("Backend API");
  const [environment, setEnvironment] = useState("Production");
  const [provider, setProvider] = useState("AWS");
  const [runtime, setRuntime] = useState("ECS");
  const [metadata, setMetadata] = useState(
    '{ "team": "commerce", "owner": "platform" }',
  );

  const [showComparison, setShowComparison] = useState(false);
  const [resolved, setResolved] = useState(false);
  const [message, setMessage] = useState("");

  const handleSave = () => {
    setMessage(
      "Configuration changes are ready. Saving will be available when the API is connected.",
    );
  };

  const goBack = () => {
    router.push(`/workloads/${workloadName}`);
  };

  const selectClass =
    "h-11 w-full border-white/[0.10] bg-[#0B0B0D] text-sm text-[#E4E4E7] shadow-none hover:bg-[#0B0B0D] hover:border-white/[0.18] focus-visible:border-[#7D57EF]/70 focus-visible:ring-[#7D57EF]/20";

  const inputClass =
    "h-11 w-full border-white/[0.10] bg-[#0B0B0D] text-sm text-[#E4E4E7] shadow-none placeholder:text-[#52525B] hover:border-white/[0.18] focus-visible:border-[#7D57EF]/70 focus-visible:ring-[#7D57EF]/20";

  const labelClass = "text-xs font-medium text-[#A1A1AA]";

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-[1500px] flex-col px-3 py-5 min-[375px]:px-4 sm:px-6 sm:py-7 lg:px-9">
        {/* Breadcrumb */}
        <nav className="mb-7 flex min-w-0 flex-wrap items-center gap-2 text-xs">
          <button
            onClick={goBack}
            className="cursor-pointer text-[#71717A] transition-colors hover:text-white"
          >
            Workloads
          </button>

          <span className="text-[#52525B]">/</span>

          <button
            onClick={goBack}
            className="max-w-[140px] cursor-pointer truncate text-[#A1A1AA] transition-colors hover:text-white"
          >
            {workloadName}
          </button>

          <span className="text-[#52525B]">/</span>

          <span className="text-[#E4E4E7]">Edit configuration</span>
        </nav>

        {/* Page header */}
        <div className="flex flex-col gap-5 border-b border-white/[0.08] pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <Button
              type="button"
              variant="ghost"
              onClick={goBack}
              className="h-auto gap-2 p-0 text-sm text-[#85858F] hover:bg-transparent hover:text-white cursor-pointer"
            >
              <ArrowLeft className="size-4 " />
              Back to workload
            </Button>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[25px] font-semibold tracking-tight text-[#FAFAFA] sm:text-[30px]">
                Edit configuration
              </h1>
            </div>

            <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-[#85858F]">
              Changes are saved only when you choose Save configuration.
            </p>
          </div>
        </div>

        {/* Revision warning */}
        <div className="mt-6 rounded-xl border border-amber-400/[0.20] bg-amber-400/[0.035] p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 gap-3">
              <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber-400" />

              <div className="min-w-0">
                <h2 className="text-[13px] font-medium text-[#F4F4F5]">
                  A newer configuration is available
                </h2>

                <p className="mt-1.5 max-w-3xl text-xs leading-relaxed text-[#A1A1AA]">
                  Your draft is preserved below. Another member saved revision
                  13 while you were editing revision 12. Review the latest
                  values before saving.
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="text-[#85858F]">
                    Your revision{" "}
                    <span className="font-mono text-[#E4E4E7]">12</span>
                  </span>

                  <span className="text-[#52525B]">→</span>

                  <span className="text-[#85858F]">
                    Latest revision{" "}
                    <span className="font-mono text-amber-300">13</span>
                  </span>
                </div>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={() => setShowComparison(!showComparison)}
              className="h-9 shrink-0 cursor-pointer border-amber-400/[0.25] bg-amber-400/[0.06] px-3.5 text-xs font-medium text-amber-200 hover:border-amber-400/40 hover:bg-amber-400/[0.12] hover:text-amber-100"
            >
              {showComparison
                ? "Hide comparison"
                : "Reload and compare revisions"}
            </Button>
          </div>
        </div>

        {/* Full-width form */}
        <div className="mt-6 min-w-0 w-full">
          <Card className="min-w-0 w-full gap-0 overflow-hidden rounded-xl border-white/[0.09] bg-[#101012] py-0 shadow-none">
            <CardContent className="space-y-7 p-5 sm:p-6 lg:p-7">
              {/* Identity */}
              <div>
                <div className="mb-5">
                  <h3 className="text-xs font-semibold text-[#E4E4E7]">
                    Your local draft
                  </h3>
                  <p className="mt-1 text-[11px] text-[#71717A]">
                    checkout-api · Based on configuration revision 12
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-2">
                    <Label className={labelClass}>Workload name</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className={inputClass}
                      placeholder="Enter workload name"
                    />
                  </div>

                  <div className="min-w-0 space-y-2">
                    <Label className={labelClass}>Workload type</Label>
                    <Select
                      value={workloadType}
                      onValueChange={(value) =>
                        value !== null && setWorkloadType(value)
                      }
                    >
                      <SelectTrigger className={selectClass}>
                        <SelectValue placeholder="Select workload type" />
                      </SelectTrigger>
                      <SelectContent className="border-white/[0.10] bg-[#151517] text-[#E4E4E7]">
                        <SelectItem value="Backend API">Backend API</SelectItem>
                        <SelectItem value="Frontend application">
                          Frontend application
                        </SelectItem>
                        <SelectItem value="Worker">Worker</SelectItem>
                        <SelectItem value="AI Agent">AI Agent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="min-w-0 space-y-2 sm:col-span-2">
                    <Label className={labelClass}>Environment</Label>
                    <Select
                      value={environment}
                      onValueChange={(value) =>
                        value !== null && setEnvironment(value)
                      }
                    >
                      <SelectTrigger className={selectClass}>
                        <SelectValue placeholder="Select environment" />
                      </SelectTrigger>
                      <SelectContent className="border-white/[0.10] bg-[#151517] text-[#E4E4E7]">
                        <SelectItem value="Production">Production</SelectItem>
                        <SelectItem value="Staging">Staging</SelectItem>
                        <SelectItem value="Development">Development</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator className="bg-white/[0.07]" />

              {/* Infrastructure */}
              <div>
                <div className="mb-5">
                  <h3 className="text-xs font-semibold text-[#E4E4E7]">
                    Infrastructure & runtime
                  </h3>
                  <p className="mt-1 text-[11px] text-[#71717A]">
                    Define where and how this workload runs.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2">
                  <div className="min-w-0 space-y-2">
                    <Label className={labelClass}>Provider</Label>
                    <Select
                      value={provider}
                      onValueChange={(value) =>
                        value !== null && setProvider(value)
                      }
                    >
                      <SelectTrigger className={selectClass}>
                        <SelectValue placeholder="Select provider" />
                      </SelectTrigger>
                      <SelectContent className="border-white/[0.10] bg-[#151517] text-[#E4E4E7]">
                        <SelectItem value="AWS">AWS</SelectItem>
                        <SelectItem value="Google Cloud">
                          Google Cloud
                        </SelectItem>
                        <SelectItem value="Azure">Azure</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="min-w-0 space-y-2">
                    <Label className={labelClass}>Runtime target</Label>
                    <Select
                      value={runtime}
                      onValueChange={(value) =>
                        value !== null && setRuntime(value)
                      }
                    >
                      <SelectTrigger className={selectClass}>
                        <SelectValue placeholder="Select runtime" />
                      </SelectTrigger>
                      <SelectContent className="border-white/[0.10] bg-[#151517] text-[#E4E4E7]">
                        <SelectItem value="ECS">ECS</SelectItem>
                        <SelectItem value="EC2">EC2</SelectItem>
                        <SelectItem value="Fargate">Fargate</SelectItem>
                        <SelectItem value="Kubernetes">Kubernetes</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <Separator className="bg-white/[0.07]" />

              {/* Metadata */}
              {/* Metadata */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-sm font-medium text-[#E4E4E7]">
                    Metadata (optional)
                  </h3>
                </div>

                <Textarea
                  value={metadata}
                  onChange={(e) => setMetadata(e.target.value)}
                  rows={4}
                  className="min-h-[110px] resize-y border-white/[0.10] bg-[#0B0B0D] text-sm text-[#E4E4E7] shadow-none placeholder:text-[#52525B] hover:border-white/[0.18] focus-visible:border-[#7D57EF]/70 focus-visible:ring-[#7D57EF]/20 font-mono"
                  placeholder='{ "team": "commerce", "owner": "platform" }'
                />

                <p className="text-xs text-[#85858F]">
                  Bounded metadata only. Values are validated before saving.
                </p>

                <div className="rounded-xl border border-white/[0.06] bg-[#0B0B0D] p-5">
                  <p className="text-sm text-[#85858F]">
                    Draft revision sent with save
                  </p>

                  <p className="mt-3 font-mono text-sm text-[#E4E4E7]">
                    expected_config_revision: 12
                  </p>
                </div>
              </div>
            </CardContent>

            <div className="border-t border-white/[0.07] bg-white/[0.015] px-5 py-4 sm:px-6">
              <p className="text-[11px] leading-relaxed text-[#85858F]">
                Saving is paused until you compare the latest revision. Your
                local draft will not be overwritten by refresh.
              </p>
            </div>
          </Card>
        </div>

        {/* Revision comparison */}
        {showComparison && (
          <Card className="mt-5 gap-0 overflow-hidden rounded-xl border-white/[0.09] bg-[#101012] py-0 shadow-none">
            <CardHeader className="border-b border-white/[0.07] px-5 py-4 sm:px-6">
              <CardTitle className="text-[13px] font-semibold text-[#F4F4F5]">
                Revision comparison
              </CardTitle>
              <CardDescription className="text-xs text-[#85858F]">
                Review your draft against the latest saved configuration.
              </CardDescription>
            </CardHeader>

            <CardContent className="grid grid-cols-1 p-0 sm:grid-cols-2">
              <div className="border-b border-white/[0.07] p-5 sm:border-b-0 sm:border-r sm:border-white/[0.07] sm:p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#A78BFA]">
                  Your local draft · Rev 12
                </p>
                <p className="mt-4 break-all text-sm font-medium text-[#E4E4E7]">
                  {name}
                </p>
                <p className="mt-2 text-xs text-[#85858F]">
                  {environment} · {provider} / {runtime}
                </p>
              </div>

              <div className="p-5 sm:p-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-amber-300">
                  Latest configuration · Rev 13
                </p>
                <p className="mt-4 text-sm font-medium text-[#E4E4E7]">
                  {workloadName}
                </p>
                <p className="mt-2 text-xs text-[#85858F]">
                  Production · AWS / ECS
                </p>
              </div>
            </CardContent>

            <div className="flex flex-col gap-3 border-t border-white/[0.07] bg-white/[0.015] p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <p className="text-[11px] leading-relaxed text-[#71717A]">
                This is a sample comparison until revision data is connected to
                the backend.
              </p>

              <Button
                type="button"
                onClick={() => {
                  setResolved(true);
                  setShowComparison(false);
                }}
                className="h-9 cursor-pointer bg-[#7D57EF] px-4 text-xs font-medium text-white hover:bg-[#6C49D5]"
              >
                Keep my draft
              </Button>
            </div>
          </Card>
        )}

        {/* Feedback */}
        {message && (
          <div className="mt-5 rounded-lg border border-[#7D57EF]/20 bg-[#7D57EF]/[0.06] px-4 py-3 text-xs leading-relaxed text-[#B69AFF]">
            {message}
          </div>
        )}

        {/* Footer actions */}
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-start">
          <Button
            type="button"
            onClick={handleSave}
            disabled={!resolved}
            className="h-10 cursor-pointer bg-[#1A1A1A] px-5 text-xs font-medium text-white hover:bg-[#2A2A2A] disabled:cursor-not-allowed disabled:opacity-40"
          >
            Save configuration
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={goBack}
            className="h-10 cursor-pointer border-white/[0.12] bg-transparent px-5 text-xs font-medium text-[#A1A1AA] hover:border-white/[0.20] hover:bg-white/[0.04] hover:text-white"
          >
            Cancel
          </Button>
        </div>

        <ConsoleFooter />
      </div>
    </AppLayout>
  );
}

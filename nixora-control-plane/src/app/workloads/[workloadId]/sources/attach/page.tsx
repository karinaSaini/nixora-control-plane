"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ChevronRight,
  Copy,
  FileArchive,
  GitBranch,
  Info,
  Search,
} from "lucide-react";

import { AppLayout } from "@/components/layout/app-layout";
import ConsoleFooter from "@/components/layout/ConsoleFooter";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type SourceTab = "github" | "upload";

const fullSha = "8f2c9a1d7e6b4032a9d1c576ef43b8a026d5e190";

export default function AttachSourcePage() {
  const params = useParams<{ workloadId: string }>();
  const router = useRouter();

  const workloadName = params.workloadId || "checkout-api";

  const [activeTab, setActiveTab] = useState<SourceTab>("github");
  const [search, setSearch] = useState("checkout");
  const [selectedRepo, setSelectedRepo] = useState(true);
  const [branch, setBranch] = useState("main");
  const [message, setMessage] = useState("");

  const repositoryName = "meridian/checkout-api";

  const showRepository = repositoryName
    .toLowerCase()
    .includes(search.toLowerCase());

  const tabs = [
    { id: "github" as const, label: "GitHub repository" },
    { id: "upload" as const, label: "Upload bundle" },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullSha);
      setMessage("Full commit SHA copied to clipboard.");

      setTimeout(() => {
        setMessage("");
      }, 2500);
    } catch {
      setMessage("Unable to copy commit SHA.");

      setTimeout(() => {
        setMessage("");
      }, 2500);
    }
  };

  const handleAttach = () => {
    setMessage(
      "Source attachment will be available when the API is connected.",
    );

    setTimeout(() => {
      setMessage("");
    }, 2500);
  };

  return (
    <AppLayout>
      <div className="mx-auto flex min-h-[calc(100dvh-64px)] w-full min-w-0 max-w-[1600px] flex-col px-3 py-5 min-[375px]:px-4 sm:px-6 sm:py-7 lg:px-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex min-w-0 flex-wrap items-center gap-2 text-xs">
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
            className="shrink-0 cursor-pointer text-[#71717A] transition-colors hover:text-white"
          >
            {workloadName}
          </button>

          <ChevronRight size={13} className="shrink-0 text-[#52525B]" />

          <span className="text-[#A1A1AA]">Sources</span>
        </nav>

        {/* Page Header */}
        <div className="flex flex-col gap-4 border-b border-white/8 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#FAFAFA] sm:text-[28px]">
              Attach source
            </h1>

            <p className="mt-2 text-sm leading-relaxed text-[#85858F]">
              Pin an immutable source to {workloadName} before deploying.
            </p>
          </div>
        </div>

        {/* Source Tabs */}
        <div className="mt-5 flex w-full min-w-0 items-center gap-2 rounded-xl border border-white/8 bg-[#111113] p-2 sm:mt-6 sm:w-fit sm:gap-3">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              type="button"
              variant="ghost"
              onClick={() => {
                setActiveTab(tab.id);
                setMessage("");
              }}
              className={`relative h-auto min-w-0 flex-1 cursor-pointer whitespace-nowrap rounded-lg border px-2 py-3 text-xs font-medium transition-colors duration-150 sm:min-w-27.5 sm:flex-none sm:px-5 sm:text-[13px] ${
                activeTab === tab.id
                  ? "border-[#EDEDED] bg-[#EDEDED] text-black hover:border-[#EDEDED] hover:bg-[#EDEDED] hover:text-black"
                  : "border-transparent bg-transparent text-[#85858F] hover:border-white/12 hover:bg-white/6 hover:text-[#E4E4E7]"
              }`}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {/* Feedback */}
        {message && (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-white/10 bg-[#111113] px-4 py-3.5 text-xs leading-relaxed text-[#D4D4D8]">
            <Info size={15} className="mt-0.5 shrink-0 text-[#A78BFA]" />
            <p>{message}</p>
          </div>
        )}

        {/* GitHub Tab */}
        {activeTab === "github" && (
          <div className="mt-5 flex min-w-0 flex-col gap-5 sm:mt-6">
            {/* GitHub Connection */}
            <Card className="gap-0 rounded-xl border-white/10 bg-[#111113] py-0 shadow-none">
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-white/8 bg-white/4">
                    <GitBranch size={18} className="text-[#D4D4D8]" />
                  </div>

                  <div className="min-w-0">
                    <h2 className="text-sm font-medium text-[#F4F4F5]">
                      GitHub connection
                    </h2>

                    <p className="mt-1 text-xs text-[#85858F]">
                      Meridian organization installation
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                  <span className="inline-flex items-center gap-2 text-[11px] font-medium text-[#A1A1AA]">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Ready
                  </span>

                  <span className="text-xs text-[#D4D4D8]">
                    Connected · meridian
                  </span>
                </div>
              </CardContent>

              <div className="border-t border-white/[0.07] px-4 py-3 sm:px-5">
                <p className="text-xs leading-relaxed text-[#85858F]">
                  Repository metadata and source access for repositories allowed
                  by your installation. Only organization admins can manage this
                  connection.
                </p>
              </div>
            </Card>

            {/* Main Content Grid */}
            <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[1.35fr_0.85fr]">
              {/* Repository Selection */}
              <Card className="min-w-0 gap-0 rounded-xl border-white/10 bg-[#111113] py-0 shadow-none">
                <CardHeader className="border-b border-white/[0.07] px-4 py-4 sm:px-5">
                  <CardTitle className="text-sm font-medium text-[#F4F4F5]">
                    Select a repository
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex flex-col gap-5 p-4 sm:p-5">
                  {/* Repository Search */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="repository-search"
                      className="text-xs font-medium text-[#D4D4D8]"
                    >
                      Search repositories
                    </Label>

                    <div className="relative">
                      <Search
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A]"
                      />

                      <Input
                        id="repository-search"
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search repositories..."
                        className="h-10 border-white/15 bg-[#0B0B0D] pl-9 text-sm text-[#E4E4E7] placeholder:text-[#52525B] focus-visible:border-white/30 focus-visible:ring-1 focus-visible:ring-white/10"
                      />
                    </div>
                  </div>

                  {/* Repository Option */}
                  <div className="space-y-2">
                    {showRepository && (
                      <button
                        type="button"
                        onClick={() => setSelectedRepo(!selectedRepo)}
                        className={`flex w-full min-w-0 items-center justify-between gap-3 rounded-lg border p-3 text-left transition-colors ${
                          selectedRepo
                            ? "border-white/[0.14] bg-white/4.5"
                            : "border-white/8 bg-transparent hover:border-white/16 hover:bg-white/2.5"
                        }`}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                              selectedRepo
                                ? "border-[#EDEDED]"
                                : "border-[#71717A]"
                            }`}
                          >
                            {selectedRepo && (
                              <span className="size-2 rounded-full bg-[#EDEDED]" />
                            )}
                          </span>

                          <GitBranch
                            size={16}
                            className="shrink-0 text-[#A1A1AA]"
                          />

                          <span className="break-all text-xs font-medium text-[#D4D4D8]">
                            {repositoryName}
                          </span>
                        </span>

                        <span className="shrink-0 text-[11px] text-[#85858F]">
                          Private · main
                        </span>
                      </button>
                    )}

                    {!showRepository && (
                      <p className="rounded-lg border border-white/8 p-4 text-xs text-[#85858F]">
                        No repositories found.
                      </p>
                    )}
                  </div>

                  {/* Branch */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="branch"
                      className="text-xs font-medium text-[#D4D4D8]"
                    >
                      Branch
                    </Label>

                    <Input
                      id="branch"
                      type="text"
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="h-10 border-white/15 bg-[#0B0B0D] text-sm text-[#E4E4E7] focus-visible:border-white/30 focus-visible:ring-1 focus-visible:ring-white/10"
                    />

                    <p className="text-[11px] leading-relaxed text-[#85858F]">
                      Branch is a label; the source is pinned to the selected
                      commit.
                    </p>
                  </div>

                  {/* Commit */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="commit"
                      className="text-xs font-medium text-[#D4D4D8]"
                    >
                      Commit
                    </Label>

                    <Input
                      id="commit"
                      type="text"
                      value="8f2c9a1 · Validate checkout schema"
                      readOnly
                      className="h-10 border-white/15 bg-[#0B0B0D] text-xs text-[#E4E4E7] focus-visible:border-white/30 focus-visible:ring-1 focus-visible:ring-white/10"
                    />

                    <p className="text-[11px] text-[#85858F]">
                      Alex Lee · Nov 2, 2026, 08:41 UTC
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Review Source Reference */}
              <Card className="min-w-0 gap-0 rounded-xl border-white/10 bg-[#111113] py-0 shadow-none">
                <CardHeader className="border-b border-white/[0.07] px-4 py-4 sm:px-5">
                  <CardTitle className="text-sm font-medium text-[#F4F4F5]">
                    Review source reference
                  </CardTitle>
                </CardHeader>

                <CardContent className="flex flex-col gap-5 p-4 sm:p-5">
                  {/* Selected Workload */}
                  <div>
                    <p className="text-xs text-[#85858F]">Selected workload</p>

                    <p className="mt-2 wrap-break-word text-sm font-medium text-[#E4E4E7]">
                      {workloadName} · Production
                    </p>
                  </div>

                  <div className="h-px bg-white/[0.07]" />

                  {/* Immutable Commit SHA */}
                  <div className="min-w-0">
                    <p className="text-xs text-[#85858F]">
                      Immutable commit SHA
                    </p>

                    <p className="mt-3 break-all rounded-lg border border-white/8 bg-[#0B0B0D] p-3 font-mono text-xs leading-relaxed text-[#D4D4D8]">
                      {fullSha}
                    </p>

                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleCopy}
                      className="mt-3 h-9 cursor-pointer gap-2 border-white/12 bg-transparent px-3 text-xs font-medium text-[#D4D4D8] hover:border-white/22 hover:bg-white/5 hover:text-white"
                    >
                      <Copy size={13} />
                      Copy full SHA
                    </Button>
                  </div>

                  {/* Immutable Information */}
                  <div className="flex min-w-0 gap-3 rounded-lg border border-[#A78BFA]/12 bg-[#A78BFA]/4.5 p-3.5">
                    <Info
                      size={15}
                      className="mt-0.5 shrink-0 text-[#A78BFA]"
                    />

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#B69AFF]">
                        Immutable source
                      </p>

                      <p className="mt-1 text-xs leading-relaxed text-[#B69AFF]">
                        Future changes to main will not change this source
                        reference.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Separate Attach Source Card */}
            <Card className="gap-0 rounded-xl border-white/10 bg-[#111113] py-0 shadow-none">
              <CardContent className="p-4 sm:p-5">
                <h3 className="text-sm font-medium text-[#F4F4F5]">
                  Ready to attach?
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-[#85858F]">
                  Review the repository and commit details before attaching this
                  source to your workload.
                </p>

                <Button
                  type="button"
                  onClick={handleAttach}
                  disabled={!selectedRepo || !branch.trim()}
                  className="btn-primary mt-4 h-11 w-full cursor-pointer rounded-md border border-[#EDEDED] px-5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
                >
                  Attach Selected commit
                </Button>

                <p className="mt-3 text-[11px] leading-relaxed text-[#85858F]">
                  Source attachment requires an active API connection.
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Upload Bundle Tab */}
        {activeTab === "upload" && (
          <div className="mt-5 flex min-w-0 flex-col gap-5 sm:mt-6">
            <Card className="gap-0 rounded-xl border-white/10 bg-[#111113] py-0 shadow-none">
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <div>
                  <h2 className="text-sm font-medium text-[#F4F4F5]">
                    Upload source bundle
                  </h2>

                  <p className="mt-1 text-xs text-[#85858F]">
                    Continue to review and upload your source bundle.
                  </p>
                </div>

                <Button
                  type="button"
                  onClick={() =>
                    router.push(
                      `/workloads/${workloadName}/sources/upload/review`,
                    )
                  }
                  className="btn-primary h-10 shrink-0 cursor-pointer rounded-md border border-[#EDEDED] px-4 text-xs font-medium"
                >
                  Continue
                  <ChevronRight size={15} className="ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Footer */}
        <ConsoleFooter />
      </div>
    </AppLayout>
  );
}

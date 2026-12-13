"use client";

import { useMemo, useState } from "react";
import {
  Box,
  ChevronLeft,
  ChevronRight,
  Code2,
  MoreHorizontal,
  RefreshCw,
  Search,
  Settings2,
} from "lucide-react";

import { workloads } from "@/lib/data/workloads";
import { WorkloadsToolbar } from "./workloads-toolbar";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PAGE_SIZE = 5;

const rowIcons = [Code2, Box, Settings2, RefreshCw, Box];

export function WorkloadsList() {
  const [search, setSearch] = useState("");
  const [environment, setEnvironment] = useState("All");
  const [type, setType] = useState("All");
  const [status, setStatus] = useState("All");
  const [sortDescending, setSortDescending] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredWorkloads = useMemo(() => {
    return workloads
      .filter((workload) => {
        const searchValue = search.toLowerCase().trim();

        const matchesSearch = workload.name.toLowerCase().includes(searchValue);

        const matchesEnvironment =
          environment === "All" || workload.environment === environment;

        const matchesType = type === "All" || workload.type === type;

        const matchesStatus = status === "All" || workload.status === status;

        return (
          matchesSearch && matchesEnvironment && matchesType && matchesStatus
        );
      })
      .sort((a, b) =>
        sortDescending
          ? b.updatedTimestamp - a.updatedTimestamp
          : a.updatedTimestamp - b.updatedTimestamp,
      );
  }, [search, environment, type, status, sortDescending]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredWorkloads.length / PAGE_SIZE),
  );

  const safePage = Math.min(currentPage, totalPages);

  const visibleWorkloads = filteredWorkloads.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  function clearFilters() {
    setSearch("");
    setEnvironment("All");
    setType("All");
    setStatus("All");
    setSortDescending(true);
    setCurrentPage(1);
  }

  function changePage(page: number) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  }

  return (
    <div className="w-full min-w-0 space-y-4 sm:space-y-5">
      {/* Toolbar */}
      <div className="w-full min-w-0">
        <WorkloadsToolbar
          search={search}
          onSearchChange={(value) => {
            setSearch(value);
            setCurrentPage(1);
          }}
          environment={environment}
          onEnvironmentChange={(value) => {
            setEnvironment(value);
            setCurrentPage(1);
          }}
          type={type}
          onTypeChange={(value) => {
            setType(value);
            setCurrentPage(1);
          }}
          status={status}
          onStatusChange={(value) => {
            setStatus(value);
            setCurrentPage(1);
          }}
          sortDescending={sortDescending}
          onSortChange={() => setSortDescending((previous) => !previous)}
          onClear={clearFilters}
        />
      </div>

      {/* Desktop and tablet table */}
      <Card className="hidden w-full min-w-0 gap-0 overflow-hidden rounded-xl border-[#29292F] bg-[#111114] py-0 shadow-none md:block">
        <CardContent className="min-w-0 p-0">
          <div className="w-full overflow-x-auto overscroll-x-contain">
            <Table className="min-w-[900px]">
              <TableHeader>
                <TableRow className="border-[#29292F] bg-transparent hover:bg-transparent">
                  <TableHead className="h-12 min-w-[190px] pl-5 text-xs font-medium text-[#85858F]">
                    Name
                  </TableHead>

                  <TableHead className="whitespace-nowrap text-xs font-medium text-[#85858F]">
                    Type
                  </TableHead>

                  <TableHead className="whitespace-nowrap text-xs font-medium text-[#85858F]">
                    Environment
                  </TableHead>

                  <TableHead className="whitespace-nowrap text-xs font-medium text-[#85858F]">
                    Provider / Target
                  </TableHead>

                  <TableHead className="whitespace-nowrap text-xs font-medium text-[#85858F]">
                    Active Deployment
                  </TableHead>

                  <TableHead className="whitespace-nowrap text-xs font-medium text-[#85858F]">
                    Updated
                  </TableHead>

                  <TableHead className="whitespace-nowrap text-xs font-medium text-[#85858F]">
                    Status
                  </TableHead>

                  <TableHead className="w-12" />
                </TableRow>
              </TableHeader>

              <TableBody>
                {visibleWorkloads.map((workload, index) => {
                  const Icon = rowIcons[index % rowIcons.length];

                  return (
                    <TableRow
                      key={workload.id}
                      className="border-[#29292F] bg-transparent transition-colors duration-200 hover:bg-white/[0.035] data-[state=open]:bg-transparent"
                    >
                      <TableCell className="py-4 pl-5">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#303036] bg-[#1B1B20] text-[#A1A1AA]">
                            <Icon size={17} strokeWidth={1.8} />
                          </div>

                          <span
                            title={workload.name}
                            className="max-w-[180px] truncate text-xs font-medium text-[#A78BFA]"
                          >
                            {workload.name}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-xs text-[#D4D4D8]">
                        {workload.type}
                      </TableCell>

                      <TableCell>
                        <Badge
                          variant="outline"
                          className={`whitespace-nowrap rounded-md border px-2 py-1 text-[10px] font-normal ${
                            workload.environment === "Production"
                              ? "border-[#414149] bg-[#202025] text-[#D4D4D8]"
                              : "border-[#35353B] bg-[#19191D] text-[#A1A1AA]"
                          }`}
                        >
                          {workload.environment}
                        </Badge>
                      </TableCell>

                      <TableCell className="max-w-[160px] truncate text-xs text-[#D4D4D8]">
                        {workload.provider}
                      </TableCell>

                      <TableCell className="max-w-[160px] truncate text-xs text-[#D4D4D8]">
                        {workload.deployment}
                      </TableCell>

                      <TableCell className="whitespace-nowrap text-xs text-[#A1A1AA]">
                        {workload.updatedAt}
                      </TableCell>

                      <TableCell>
                        <WorkloadStatus status={workload.status} />
                      </TableCell>

                      <TableCell>
                        <WorkloadActions
                          name={workload.name}
                          status={workload.status}
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}

                {visibleWorkloads.length === 0 && (
                  <TableRow className="bg-transparent hover:bg-transparent">
                    <TableCell colSpan={8} className="h-40 text-center">
                      <EmptyState />
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Table footer */}
          <div className="flex flex-col gap-3 border-t border-[#29292F] px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <RecordInfo total={filteredWorkloads.length} />

            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              onPageChange={changePage}
            />
          </div>
        </CardContent>
      </Card>

      {/* Mobile workload cards */}
      <div className="space-y-3 md:hidden">
        {visibleWorkloads.map((workload, index) => {
          const Icon = rowIcons[index % rowIcons.length];

          return (
            <Card
              key={workload.id}
              className="w-full min-w-0 gap-0 rounded-xl border-[#29292F] bg-[#111114] py-0 shadow-none transition-colors duration-200 hover:border-[#414149]"
            >
              <CardContent className="min-w-0 p-3.5 sm:p-4">
                <div className="flex min-w-0 items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-[#303036] bg-[#1B1B20] text-[#A1A1AA]">
                      <Icon size={18} strokeWidth={1.8} />
                    </div>

                    <div className="min-w-0">
                      <p
                        title={workload.name}
                        className="truncate text-sm font-medium text-[#A78BFA]"
                      >
                        {workload.name}
                      </p>

                      <p className="mt-1 truncate text-xs text-[#71717A]">
                        {workload.type}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <WorkloadStatus status={workload.status} />

                    <WorkloadActions
                      name={workload.name}
                      status={workload.status}
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-3 border-t border-[#29292F] pt-4">
                  <MobileDetail
                    label="Environment"
                    value={workload.environment}
                  />

                  <MobileDetail
                    label="Provider / Target"
                    value={workload.provider}
                  />

                  <MobileDetail
                    label="Active deployment"
                    value={workload.deployment}
                  />

                  <MobileDetail label="Updated" value={workload.updatedAt} />
                </div>
              </CardContent>
            </Card>
          );
        })}

        {visibleWorkloads.length === 0 && (
          <Card className="rounded-xl border-[#29292F] bg-[#111114] shadow-none">
            <CardContent className="px-4 py-10 text-center">
              <EmptyState />
            </CardContent>
          </Card>
        )}

        {/* Mobile footer */}
        <div className="flex flex-col gap-3 border-t border-[#29292F] pt-4">
          <RecordInfo total={filteredWorkloads.length} />

          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={changePage}
          />
        </div>
      </div>
    </div>
  );
}

/* Workload status */

function WorkloadStatus({ status }: { status: "Ready" | "Archived" }) {
  const isReady = status === "Ready";

  return (
    <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-xs text-[#D4D4D8]">
      <span
        className={`size-2 rounded-full ${
          isReady ? "bg-emerald-400" : "bg-[#85858F]"
        }`}
      />
      {status}
    </span>
  );
}

/* Workload actions */

function WorkloadActions({
  name,
  status,
}: {
  name: string;
  status: "Ready" | "Archived";
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Actions for ${name}`}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-transparent text-[#85858F] transition-colors hover:bg-white/[0.07] hover:text-white focus:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7D57EF]/50 data-[state=open]:bg-transparent data-[state=open]:text-[#85858F]"
      >
        <MoreHorizontal size={17} />
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="z-50 border-[#303036] bg-[#19191D] text-[#E4E4E7]"
      >
        <DropdownMenuItem className="cursor-pointer focus:bg-white/[0.07] focus:text-white">
          View workload
        </DropdownMenuItem>

        <DropdownMenuItem className="cursor-pointer focus:bg-white/[0.07] focus:text-white">
          Deployment history
        </DropdownMenuItem>

        {status !== "Archived" && (
          <DropdownMenuItem className="cursor-pointer text-red-400 focus:bg-red-500/10 focus:text-red-400">
            Archive workload
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* Mobile detail row */

function MobileDetail({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 items-start justify-between gap-3">
      <span className="shrink-0 text-xs text-[#85858F]">{label}</span>

      <span className="min-w-0 break-words text-right text-xs leading-5 text-[#D4D4D8]">
        {value}
      </span>
    </div>
  );
}

/* Record information */

function RecordInfo({ total }: { total: number }) {
  return (
    <p className="text-[11px] leading-5 text-[#85858F]">
      Showing {total} records. Archived records are read-only.
    </p>
  );
}

/* Empty state */

function EmptyState() {
  return (
    <>
      <Search className="mx-auto mb-2 size-5 text-[#71717A]" />

      <p className="text-sm font-medium text-[#D4D4D8]">No workloads found</p>

      <p className="mt-1 text-xs text-[#71717A]">
        Try adjusting your search or filters.
      </p>
    </>
  );
}

/* Pagination */

function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        className="h-8 gap-1.5 border-[#303036] bg-[#151518] px-2.5 text-xs text-[#D4D4D8] shadow-none hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
      >
        <ChevronLeft size={14} />
        Previous
      </Button>

      <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-[#414149] bg-[#242429] text-xs tabular-nums text-white">
        {currentPage}
      </span>

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        className="h-8 gap-1.5 border-[#303036] bg-[#151518] px-2.5 text-xs text-[#D4D4D8] shadow-none hover:bg-white/[0.06] hover:text-white disabled:opacity-40"
      >
        Next
        <ChevronRight size={14} />
      </Button>
    </div>
  );
}

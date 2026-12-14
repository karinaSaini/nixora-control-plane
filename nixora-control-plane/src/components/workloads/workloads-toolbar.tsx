"use client";

import { Search, SlidersHorizontal } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface WorkloadsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  environment: string;
  onEnvironmentChange: (value: string) => void;
  type: string;
  onTypeChange: (value: string) => void;
  status: string;
  onStatusChange: (value: string) => void;
  sortDescending: boolean;
  onSortChange: () => void;
  onClear: () => void;
}

const selectTriggerClass =
  "h-10 w-auto min-w-[145px] rounded-lg border-[#303036] bg-[#151518] text-xs text-[#D4D4D8] shadow-none hover:border-[#55555E] focus:ring-[#7D57EF]/20";

const selectContentClass =
  "border-[#303036] bg-[#19191D] text-[#E4E4E7] shadow-xl";

const selectItemClass =
  "cursor-pointer text-xs text-[#D4D4D8] hover:bg-white/[0.08] hover:text-white focus:bg-white/[0.08] focus:text-white data-[highlighted]:bg-white/[0.08] data-[highlighted]:text-white data-[selected]:bg-white/[0.08] data-[selected]:text-white";

export function WorkloadsToolbar({
  search,
  onSearchChange,
  environment,
  onEnvironmentChange,
  type,
  onTypeChange,
  status,
  onStatusChange,
  sortDescending,
  onSortChange,
  onClear,
}: WorkloadsToolbarProps) {
  return (
    <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
      <div className="relative min-w-0 flex-1">
        <Search
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#85858F]"
        />

        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search workloads by name..."
          aria-label="Search workloads by name"
          className="h-10 rounded-lg border-[#303036] bg-[#151518] pl-10 text-sm text-white placeholder:text-[#71717A] shadow-none focus-visible:border-[#7D57EF] focus-visible:ring-[#7D57EF]/20"
        />
      </div>

      <div className="hidden h-7 w-px bg-white/[0.08] xl:block" />

      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={environment}
          onValueChange={(value) =>
            value !== null && onEnvironmentChange(value)
          }
        >
          <SelectTrigger className={selectTriggerClass}>
            <span className="text-[#85858F]">Environment:</span>
            <SelectValue />
          </SelectTrigger>

          <SelectContent className={selectContentClass}>
            <SelectItem value="All" className={selectItemClass}>
              All environments
            </SelectItem>
            <SelectItem value="Production" className={selectItemClass}>
              Production
            </SelectItem>
            <SelectItem value="Staging" className={selectItemClass}>
              Staging
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={type}
          onValueChange={(value) => value !== null && onTypeChange(value)}
        >
          <SelectTrigger className={selectTriggerClass}>
            <span className="text-[#85858F]">Type:</span>
            <SelectValue />
          </SelectTrigger>

          <SelectContent className={selectContentClass}>
            <SelectItem value="All" className={selectItemClass}>
              All types
            </SelectItem>
            <SelectItem value="Backend API" className={selectItemClass}>
              Backend API
            </SelectItem>
            <SelectItem value="Frontend app" className={selectItemClass}>
              Frontend app
            </SelectItem>
            <SelectItem value="Background worker" className={selectItemClass}>
              Background worker
            </SelectItem>
            <SelectItem value="Scheduled job" className={selectItemClass}>
              Scheduled job
            </SelectItem>
            <SelectItem value="Internal service" className={selectItemClass}>
              Internal service
            </SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={status}
          onValueChange={(value) => value !== null && onStatusChange(value)}
        >
          <SelectTrigger className={selectTriggerClass}>
            <span className="text-[#85858F]">Status:</span>
            <SelectValue />
          </SelectTrigger>

          <SelectContent className={selectContentClass}>
            <SelectItem value="All" className={selectItemClass}>
              All statuses
            </SelectItem>
            <SelectItem value="Ready" className={selectItemClass}>
              Ready
            </SelectItem>
            <SelectItem value="Archived" className={selectItemClass}>
              Archived
            </SelectItem>
          </SelectContent>
        </Select>

        <Button
          type="button"
          variant="outline"
          onClick={onSortChange}
          className="h-10 gap-2 rounded-lg border-[#303036] bg-[#151518] px-3 text-xs text-[#D4D4D8] shadow-none hover:bg-white/[0.06] hover:text-white"
        >
          Updated {sortDescending ? "↓" : "↑"}
        </Button>

        <Button
          type="button"
          variant="ghost"
          onClick={onClear}
          className="h-10 gap-2 px-2 text-xs text-[#A78BFA] shadow-none hover:bg-white/[0.05] hover:text-[#D4D4D8]"
        >
          <SlidersHorizontal size={15} />
          Clear filters
        </Button>
      </div>
    </div>
  );
}

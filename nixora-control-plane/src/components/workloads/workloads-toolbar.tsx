import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, SlidersHorizontal } from "lucide-react";

interface WorkloadsToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  environment: string;
  environments: string[];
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
  "app-workloads-select-trigger h-10 w-full min-w-0 rounded-md px-3 text-xs shadow-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20";

const selectContentClass =
  "app-workloads-select-content min-w-[var(--radix-select-trigger-width)] rounded-lg p-1 shadow-xl";

const selectItemClass =
  "app-workloads-select-item my-1 min-h-9 cursor-pointer rounded-md px-2.5 py-2 text-xs outline-none transition-colors";

export function WorkloadsToolbar({
  search,
  onSearchChange,
  environment,
  environments,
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
    <div className="grid w-full min-w-0 grid-cols-1 items-center gap-4 xl:grid-cols-[minmax(220px,1fr)_auto_minmax(220px,1fr)] xl:gap-6">
      {/* Left: Search */}
      <div className="relative w-full min-w-0">
        <Search
          size={16}
          strokeWidth={1.8}
          className="app-workloads-search-icon pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2"
        />

        <Input
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search workloads by name..."
          aria-label="Search workloads by name"
          className="app-workloads-search h-10 w-full min-w-0 rounded-md pl-10 text-sm shadow-none transition-colors focus-visible:ring-2 focus-visible:ring-[#525252]/20"
        />
      </div>

      {/* Center: Filters */}
      <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-3 xl:w-auto">
        {/* Environment */}
        <Select
          value={environment}
          onValueChange={(value) =>
            value !== null && onEnvironmentChange(value)
          }
        >
          <SelectTrigger className={selectTriggerClass}>
            <span className="app-workloads-select-label shrink-0">
              Environment:
            </span>
            <SelectValue />
          </SelectTrigger>

          <SelectContent className={selectContentClass}>
            <SelectItem value="All" className={selectItemClass}>
              All environments
            </SelectItem>
            {environments.map((value) => (
              <SelectItem key={value} value={value} className={selectItemClass}>
                <span className="capitalize">{value}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Type */}
        <Select
          value={type}
          onValueChange={(value) => value !== null && onTypeChange(value)}
        >
          <SelectTrigger className={selectTriggerClass}>
            <span className="app-workloads-select-label shrink-0">Type:</span>
            <SelectValue />
          </SelectTrigger>

          <SelectContent
            side="bottom"
            align="start"
            className={`${selectContentClass} max-h-48 overflow-y-auto`}
          >
            <SelectItem value="All" className={selectItemClass}>
              All types
            </SelectItem>
            <SelectItem value="Backend API" className={selectItemClass}>
              Backend API
            </SelectItem>
            <SelectItem value="Frontend app" className={selectItemClass}>
              Frontend app
            </SelectItem>
            <SelectItem value="gRPC service" className={selectItemClass}>
              gRPC service
            </SelectItem>
            <SelectItem value="Background worker" className={selectItemClass}>
              Background worker
            </SelectItem>
            <SelectItem value="Scheduled job" className={selectItemClass}>
              Scheduled job
            </SelectItem>
            <SelectItem value="AI agent" className={selectItemClass}>
              AI agent
            </SelectItem>
            <SelectItem value="Internal service" className={selectItemClass}>
              Internal service
            </SelectItem>
            <SelectItem value="Multi-service app" className={selectItemClass}>
              Multi-service app
            </SelectItem>
          </SelectContent>
        </Select>

        {/* Status */}
        <Select
          value={status}
          onValueChange={(value) => value !== null && onStatusChange(value)}
        >
          <SelectTrigger className={selectTriggerClass}>
            <span className="app-workloads-select-label shrink-0">Status:</span>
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
      </div>

      {/* Right: Sort & Clear */}
      <div className="flex w-full min-w-0 flex-wrap items-center gap-2 xl:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onSortChange}
          className="btn-surface h-10 shrink-0 gap-2 px-3 text-xs"
        >
          Updated {sortDescending ? "↓" : "↑"}
        </Button>

        <Button
          type="button"
          variant="ghost"
          onClick={onClear}
          className="app-workloads-clear h-10 shrink-0 gap-2 rounded-md px-2 text-xs shadow-none transition-colors"
        >
          <SlidersHorizontal size={15} />
          Clear filters
        </Button>
      </div>
    </div>
  );
}

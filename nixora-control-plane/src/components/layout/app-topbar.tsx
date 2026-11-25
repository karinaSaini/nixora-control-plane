import {
  ChevronDown,
  CircleHelp,
  UserRound,
  CheckCircle2,
  Building2,
  Menu,
} from "lucide-react";

interface AppTopbarProps {
  onMenuClick: () => void;
}

export function AppTopbar({ onMenuClick }: AppTopbarProps) {
  return (
    <header className="fixed top-0 left-0 z-40 flex h-16 w-full items-center justify-between border-b border-white/8 bg-[#0B0B0D]/95 px-4 backdrop-blur-xl md:left-64 md:w-[calc(100%-16rem)] sm:px-6 lg:px-8">
      {/* Mobile Header */}
      <div className="flex min-w-0 items-center gap-3 md:hidden">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#A1A1AA] transition-colors duration-200 hover:bg-[#1A1A1A] hover:text-[#B4A0FF]"
        >
          <Menu size={22} />
        </button>

        <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#7D57EF] text-lg font-bold text-white">
          N
        </div>

        <span className="whitespace-nowrap text-[21px] font-semibold leading-none tracking-[-0.015em] text-[#EDEDED]">
          Nixora
        </span>
      </div>

      {/* Mobile Profile */}
      <button
        type="button"
        aria-label="User profile"
        title="User profile"
        className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-[#1C1C20] text-xs font-semibold text-[#B4A0FF] md:hidden"
      >
        AL
      </button>

      {/* Desktop Organization */}
      <div className="hidden min-w-0 items-center gap-3 md:flex">
        <div className="min-w-0">
          <p className="mb-0.5 text-[10px] font-normal uppercase tracking-[0.12em] text-[#71717A]">
            Current organization
          </p>

          <button
            type="button"
            className="flex max-w-full items-center gap-2 text-sm font-normal text-[#E4E4E7] transition-colors hover:text-white"
          >
            <Building2
              size={16}
              strokeWidth={1.8}
              className="shrink-0 text-[#85858F]"
            />

            <span className="truncate">Meridian Engineering</span>

            <ChevronDown size={15} className="shrink-0 text-[#85858F]" />
          </button>
        </div>
      </div>

      {/* Desktop Right Section */}
      <div className="hidden shrink-0 items-center gap-3 md:flex sm:gap-5">
        <div className="hidden items-center gap-2 sm:flex">
          <span className="size-2 rounded-full bg-[#7D57EF]" />
          <span className="text-xs font-normal text-[#A1A1AA]">Production</span>
          <ChevronDown size={14} className="text-[#71717A]" />
        </div>

        <div className="hidden h-5 w-px bg-white/[0.08] sm:block" />

        <div className="hidden items-center gap-1.5 lg:flex">
          <CheckCircle2 size={15} className="text-emerald-400" />
          <span className="text-xs font-normal text-[#A1A1AA]">
            Operational
          </span>
        </div>

        <div className="hidden h-5 w-px bg-white/[0.08] lg:block" />

        <button
          type="button"
          aria-label="Help"
          title="Help"
          className="flex size-9 items-center justify-center rounded-lg text-[#85858F] transition-colors hover:bg-[#261B3D] hover:text-[#B69AFF]"
        >
          <CircleHelp size={18} strokeWidth={1.8} />
        </button>

        <button
          type="button"
          aria-label="User profile"
          title="User profile"
          className="flex size-9 items-center justify-center rounded-full border border-white/10 bg-[#1C1C20] text-[#D4D4D8] transition-colors hover:border-[#7D57EF]/50 hover:bg-[#261B3D]"
        >
          <UserRound size={17} strokeWidth={1.7} />
        </button>
      </div>
    </header>
  );
}

import Link from "next/link";

interface SidebarBrandProps {
  collapsed: boolean;
}

export function SidebarBrand({ collapsed }: SidebarBrandProps) {
  return (
    <Link
      href="/"
      aria-label="Nixora home"
      title="Nixora"
      className={`flex h-14 items-center ${
        collapsed ? "justify-center px-2" : "gap-2.5 px-5"
      }`}
    >
      <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#7D57EF] text-sm font-bold text-[#FFFFFF]">
        N
      </div>

      {!collapsed && (
        <span className="whitespace-nowrap font-semibold text-[22px] leading-none tracking-[-0.015em] text-[#EDEDED]">
          Nixora
        </span>
      )}
    </Link>
  );
}

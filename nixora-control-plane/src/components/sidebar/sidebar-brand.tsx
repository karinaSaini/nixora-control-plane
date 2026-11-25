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
      <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[#7D57EF] text-sm font-bold text-white">
        N
      </div>

      {!collapsed && (
        <span className="whitespace-nowrap text-[17px] font-normal tracking-tight text-white">
          nixora
        </span>
      )}
    </Link>
  );
}

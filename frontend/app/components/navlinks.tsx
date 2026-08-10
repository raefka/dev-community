"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type NavItem = {
  name: string;
  link: string;
};

export const DesktopNavLinks = ({ items }: { items: NavItem[] }) => {
  const pathname = usePathname();

  return (
    <div className="flex items-center space-x-1">
      {items.map((item) => {
        const isActive =
          pathname === item.link ||
          (item.link.split("/").length > 2 && pathname?.startsWith(item.link));

        return (
          <Link
            key={item.link}
            href={item.link}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "group relative px-3 py-2 text-[15px] font-medium transition-colors",
              isActive
                ? "text-slate-900"
                : "text-slate-600 hover:text-slate-900"
            )}
          >
            {item.name}
            <span
              className={cn(
                "pointer-events-none absolute inset-x-3 -bottom-0.5 h-0.5 origin-left rounded-full bg-gradient-to-r from-blue-600 to-indigo-500 transition-transform duration-300 ease-out",
                isActive
                  ? "scale-x-100"
                  : "scale-x-0 group-hover:scale-x-100"
              )}
            />
          </Link>
        );
      })}
    </div>
  );
};

export const MobileNavLinks = ({ items }: { items: NavItem[] }) => {
  const pathname = usePathname();

  return (
    <>
      {items.map((item) => {
        const isActive =
          pathname === item.link ||
          (item.link.split("/").length > 2 && pathname?.startsWith(item.link));

        return (
          <Link
            key={item.link}
            href={item.link}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "rounded-lg px-3 py-2.5 text-lg font-medium transition-colors",
              isActive
                ? "bg-blue-50 text-blue-600"
                : "text-slate-700 hover:bg-slate-100 hover:text-blue-600"
            )}
          >
            {item.name}
          </Link>
        );
      })}
    </>
  );
};
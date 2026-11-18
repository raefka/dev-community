import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = "text-indigo-500",
  hint,
}: {
  label: string;
  value: number | string;
  icon: LucideIcon;
  accent?: string;
  hint?: string;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-zinc-400">
          {label}
        </p>
        <span className="flex size-9 items-center justify-center rounded-xl bg-zinc-50">
          <Icon className={cn("size-4", accent)} />
        </span>
      </div>

      <p className="mt-3 font-serif text-3xl font-medium tracking-tight text-zinc-900">
        {value}
      </p>

      {hint && <p className="mt-1 text-xs text-zinc-400">{hint}</p>}
    </div>
  );
}

import type { AdminStats } from "../types/admin.types";

const BARS = [
  { key: "users", color: "bg-indigo-500", label: "users" },
  { key: "projects", color: "bg-emerald-500", label: "projects" },
  { key: "events", color: "bg-amber-500", label: "events" },
] as const;

function formatDay(value: string): string {
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    weekday: "short",
    day: "numeric",
  });
}

export function GrowthChart({
  data,
  labels,
}: {
  data: AdminStats["growth"];
  labels: { users: string; projects: string; events: string };
}) {
  const max = Math.max(
    1,
    ...data.flatMap((day) => [day.users, day.projects, day.events]),
  );

  return (
    <div>
      <div className="flex items-center gap-4 text-xs text-zinc-500">
        {BARS.map((bar) => (
          <span key={bar.key} className="inline-flex items-center gap-1.5">
            <span className={`size-2.5 rounded-full ${bar.color}`} />
            {labels[bar.key]}
          </span>
        ))}
      </div>

      <div className="mt-5 flex h-44 items-end gap-3">
        {data.map((day) => (
          <div key={day.date} className="flex flex-1 flex-col items-center">
            <div className="flex h-36 w-full items-end justify-center gap-1">
              {BARS.map((bar) => {
                const value = day[bar.key];
                return (
                  <div
                    key={bar.key}
                    className={`w-full max-w-3 rounded-t-md ${bar.color} transition-all`}
                    style={{
                      height: value === 0 ? "2px" : `${(value / max) * 100}%`,
                      opacity: value === 0 ? 0.25 : 1,
                    }}
                    title={`${value} ${bar.label}`}
                  />
                );
              })}
            </div>

            <span className="mt-2 text-[10px] text-zinc-400">
              {formatDay(day.date)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

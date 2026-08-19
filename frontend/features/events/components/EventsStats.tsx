import type { EventsStats } from "../types/events.types";

interface EventsStatsProps {
  stats: EventsStats;
  labels: {
    upcoming: string;
    conferences: string;
    hackathons: string;
    workshops: string;
    freeEvents: string;
    cities: string;
  };
}

interface StatItemProps {
  value: number;
  label: string;
  className: string;
}

function StatItem({
  value,
  label,
  className,
}: StatItemProps) {
  return (
    <div className="flex items-baseline gap-1.5">
      <span
        className={`text-lg font-bold ${className}`}
      >
        {value}
      </span>

      <span className="text-xs font-medium uppercase tracking-wider text-zinc-500">
        {label}
      </span>
    </div>
  );
}

export function EventsStats({
  stats,
  labels,
}: EventsStatsProps) {
  return (
    <div className="border-b border-zinc-800 bg-black px-4 py-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-8 gap-y-2">
        <StatItem
          value={stats.upcoming}
          label={labels.upcoming}
          className="text-white"
        />

        <StatItem
          value={stats.conferences}
          label={labels.conferences}
          className="text-indigo-400"
        />

        <StatItem
          value={stats.hackathons}
          label={labels.hackathons}
          className="text-orange-400"
        />

        <StatItem
          value={stats.workshops}
          label={labels.workshops}
          className="text-blue-400"
        />

        <StatItem
          value={stats.freeEvents}
          label={labels.freeEvents}
          className="text-emerald-400"
        />

        <StatItem
          value={stats.cities}
          label={labels.cities}
          className="text-pink-400"
        />
      </div>
    </div>
  );
}
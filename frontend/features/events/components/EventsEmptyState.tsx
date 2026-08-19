interface EventsEmptyStateProps {
  title: string;
  subtitle: string;
}

export function EventsEmptyState({
  title,
  subtitle,
}: EventsEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-20 shadow-sm ring-1 ring-zinc-100">
      <h3 className="text-lg font-medium text-zinc-600">
        {title}
      </h3>

      <p className="mt-1 text-sm text-zinc-400">
        {subtitle}
      </p>
    </div>
  );
}
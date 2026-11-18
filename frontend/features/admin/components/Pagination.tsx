import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

export function Pagination({
  page,
  meta,
  setPage,
  labels,
}: {
  page: number;
  meta?: { total: number; page: number; limit: number; totalPages: number };
  setPage: (page: number) => void;
  labels: { previous: string; next: string; page: string };
}) {
  if (!meta || meta.totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-3 border-t border-zinc-200 px-4 py-3">
      <p className="text-xs text-zinc-500">
        {labels.page
          .replace("{page}", String(meta.page))
          .replace("{total}", String(meta.totalPages))}
      </p>

      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          <ChevronLeft className="size-4" />
          {labels.previous}
        </Button>

        <Button
          variant="outline"
          size="sm"
          disabled={page >= meta.totalPages}
          onClick={() => setPage(page + 1)}
        >
          {labels.next}
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}

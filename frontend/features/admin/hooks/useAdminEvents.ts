"use client";

import { useCallback, useEffect, useState } from "react";

import { adminService } from "../services/admin.service";
import type { AdminEvent, Paginated } from "../types/admin.types";

export function useAdminEvents() {
  const [result, setResult] = useState<Paginated<AdminEvent> | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(
      () => {
        setLoading(true);

        adminService
          .getEvents({ page, limit: 10, search })
          .then((data) => {
            if (cancelled) return;
            setResult(data);
            setError(null);
          })
          .catch((err: unknown) => {
            if (cancelled) return;
            setError(
              err instanceof Error ? err.message : "Failed to load events",
            );
          })
          .finally(() => {
            if (cancelled) return;
            setLoading(false);
          });
      },
      search ? 300 : 0,
    );

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [page, search, refreshKey]);

  const remove = useCallback(async (id: number) => {
    await adminService.deleteEvent(id);
    setRefreshKey((key) => key + 1);
  }, []);

  const updateSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  return {
    events: result?.data ?? [],
    meta: result?.meta,
    page,
    setPage,
    search,
    setSearch: updateSearch,
    loading,
    error,
    remove,
  };
}

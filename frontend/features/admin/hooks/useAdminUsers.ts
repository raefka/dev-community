"use client";

import { useCallback, useEffect, useState } from "react";

import { adminService } from "../services/admin.service";
import type {
  AdminRole,
  AdminUser,
  Paginated,
} from "../types/admin.types";

export function useAdminUsers() {
  const [result, setResult] = useState<Paginated<AdminUser> | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<AdminRole | "ALL">("ALL");
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const timer = setTimeout(
      () => {
        setLoading(true);

        adminService
          .getUsers({ page, limit: 10, search, role: roleFilter })
          .then((data) => {
            if (cancelled) return;
            setResult(data);
            setError(null);
          })
          .catch((err: unknown) => {
            if (cancelled) return;
            setError(
              err instanceof Error ? err.message : "Failed to load users",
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
  }, [page, search, roleFilter, refreshKey]);

  const refresh = useCallback(() => {
    setRefreshKey((key) => key + 1);
  }, []);

  const updateRole = useCallback(
    async (id: number, role: AdminRole) => {
      const updated = await adminService.updateUserRole(id, role);
      setResult((prev) =>
        prev
          ? {
              ...prev,
              data: prev.data.map((user) =>
                user.id === id ? { ...user, ...updated } : user,
              ),
            }
          : prev,
      );
    },
    [],
  );

  const remove = useCallback(async (id: number) => {
    await adminService.deleteUser(id);
    setRefreshKey((key) => key + 1);
  }, []);

  const updateSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const updateRoleFilter = useCallback((value: AdminRole | "ALL") => {
    setRoleFilter(value);
    setPage(1);
  }, []);

  return {
    users: result?.data ?? [],
    meta: result?.meta,
    page,
    setPage,
    search,
    setSearch: updateSearch,
    roleFilter,
    setRoleFilter: updateRoleFilter,
    loading,
    error,
    refresh,
    updateRole,
    remove,
  };
}

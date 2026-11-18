"use client";

import { ShieldCheck, ShieldOff, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/app/components/toast";
import { useLocale } from "@/lib/i18n/locale-provider";
import { useUserStore } from "@/store/userStore";
import { Pagination } from "@/features/admin/components/Pagination";
import { useAdminUsers } from "@/features/admin/hooks/useAdminUsers";
import type { AdminUser } from "@/features/admin/types/admin.types";

export default function AdminUsersPage() {
  const { lang, t } = useLocale();
  const { showToast } = useToast();
  const currentUser = useUserStore((state) => state.user);

  const {
    users,
    meta,
    page,
    setPage,
    search,
    setSearch,
    roleFilter,
    setRoleFilter,
    loading,
    error,
    refresh,
    updateRole,
    remove,
  } = useAdminUsers();

  const date = (value: string) =>
    new Date(value).toLocaleDateString(lang, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const handleRole = async (user: AdminUser) => {
    const nextRole = user.role === "ADMIN" ? "USER" : "ADMIN";

    try {
      await updateRole(user.id, nextRole);
      showToast(t.admin.users.roleUpdated);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t.admin.users.failedUpdate,
      );
    }
  };

  const handleDelete = async (user: AdminUser) => {
    const label = user.name || user.email;
    const confirmed = window.confirm(
      t.admin.users.deleteDescription.replace("{name}", label),
    );

    if (!confirmed) return;

    try {
      await remove(user.id);
      showToast(t.admin.users.deleted);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t.admin.users.failedDelete,
      );
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-zinc-900">
          {t.admin.users.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          {t.admin.users.subtitle}
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t.admin.users.searchPlaceholder}
          className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />

        <select
          value={roleFilter}
          onChange={(event) =>
            setRoleFilter(event.target.value as "ALL" | "USER" | "ADMIN")
          }
          className="h-9 rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none focus:border-indigo-400"
        >
          <option value="ALL">{t.admin.users.allRoles}</option>
          <option value="USER">{t.admin.users.roleUser}</option>
          <option value="ADMIN">{t.admin.users.roleAdmin}</option>
        </select>

        <Button variant="outline" size="sm" onClick={refresh}>
          {t.admin.refresh}
        </Button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-5 py-3 font-medium">
                  {t.admin.users.user}
                </th>
                <th className="px-5 py-3 font-medium">
                  {t.admin.users.role}
                </th>
                <th className="px-5 py-3 font-medium">
                  {t.admin.users.joined}
                </th>
                <th className="px-5 py-3 font-medium">
                  {t.admin.users.activity}
                </th>
                <th className="px-5 py-3 text-right font-medium">
                  {t.admin.users.actions}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-zinc-400"
                  >
                    {t.admin.loading}
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-zinc-400"
                  >
                    {t.admin.users.empty}
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const isSelf = user.id === currentUser?.id;

                  return (
                    <tr key={user.id} className="hover:bg-zinc-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-semibold text-indigo-600">
                            {(user.name || user.email)
                              .slice(0, 2)
                              .toUpperCase()}
                          </span>
                          <div className="min-w-0">
                            <p className="flex items-center gap-2 truncate font-medium text-zinc-800">
                              {user.name || user.email}
                              {isSelf && (
                                <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-500">
                                  {t.admin.users.you}
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-zinc-400">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-3">
                        <span
                          className={
                            user.role === "ADMIN"
                              ? "rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600"
                              : "rounded-full bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-500"
                          }
                        >
                          {user.role === "ADMIN"
                            ? t.admin.users.roleAdmin
                            : t.admin.users.roleUser}
                        </span>
                      </td>

                      <td className="px-5 py-3 text-xs text-zinc-500">
                        {date(user.createdAt)}
                      </td>

                      <td className="px-5 py-3 text-xs text-zinc-500">
                        {user._count.projects} {t.admin.users.projects} ·{" "}
                        {user._count.Events} {t.admin.users.events} ·{" "}
                        {user._count.Bookings} {t.admin.users.bookings}
                      </td>

                      <td className="px-5 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isSelf}
                            onClick={() => void handleRole(user)}
                          >
                            {user.role === "ADMIN" ? (
                              <>
                                <ShieldOff className="size-3.5" />
                                {t.admin.users.makeUser}
                              </>
                            ) : (
                              <>
                                <ShieldCheck className="size-3.5" />
                                {t.admin.users.makeAdmin}
                              </>
                            )}
                          </Button>

                          <Button
                            variant="destructive"
                            size="sm"
                            disabled={isSelf}
                            onClick={() => void handleDelete(user)}
                          >
                            <Trash2 className="size-3.5" />
                            {t.admin.users.delete}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={page}
          meta={meta}
          setPage={setPage}
          labels={t.admin.pagination}
        />
      </div>
    </div>
  );
}

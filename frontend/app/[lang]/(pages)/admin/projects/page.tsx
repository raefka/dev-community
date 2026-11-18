"use client";

import Link from "next/link";
import { ExternalLink, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useToast } from "@/app/components/toast";
import { useLocale } from "@/lib/i18n/locale-provider";
import { Pagination } from "@/features/admin/components/Pagination";
import { useAdminProjects } from "@/features/admin/hooks/useAdminProjects";
import type { AdminProject } from "@/features/admin/types/admin.types";

export default function AdminProjectsPage() {
  const { lang, t } = useLocale();
  const { showToast } = useToast();

  const {
    projects,
    meta,
    page,
    setPage,
    search,
    setSearch,
    loading,
    error,
    remove,
  } = useAdminProjects();

  const date = (value: string) =>
    new Date(value).toLocaleDateString(lang, {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const handleDelete = async (project: AdminProject) => {
    const confirmed = window.confirm(
      t.admin.projects.deleteDescription.replace("{title}", project.title),
    );

    if (!confirmed) return;

    try {
      await remove(project.id);
      showToast(t.admin.projects.deleted);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t.admin.projects.failedDelete,
      );
    }
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-zinc-900">
          {t.admin.projects.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-500">
          {t.admin.projects.subtitle}
        </p>
      </header>

      <input
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t.admin.projects.searchPlaceholder}
        className="h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      />

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-zinc-50 text-[11px] uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-5 py-3 font-medium">
                  {t.admin.projects.project}
                </th>
                <th className="px-5 py-3 font-medium">
                  {t.admin.projects.owner}
                </th>
                <th className="px-5 py-3 font-medium">
                  {t.admin.stats.comments}
                </th>
                <th className="px-5 py-3 font-medium">
                  {t.admin.projects.created}
                </th>
                <th className="px-5 py-3 text-right font-medium">
                  {t.admin.projects.actions}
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
              ) : projects.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-zinc-400"
                  >
                    {t.admin.projects.empty}
                  </td>
                </tr>
              ) : (
                projects.map((project) => (
                  <tr key={project.id} className="hover:bg-zinc-50/60">
                    <td className="px-5 py-3">
                      <p className="max-w-[280px] truncate font-medium text-zinc-800">
                        {project.title}
                      </p>
                      <p className="max-w-[280px] truncate text-xs text-zinc-400">
                        {project.repoUrl}
                      </p>
                    </td>

                    <td className="px-5 py-3">
                      <p className="truncate text-zinc-700">
                        {project.user.name || project.user.email}
                      </p>
                      <p className="truncate text-xs text-zinc-400">
                        {project.user.email}
                      </p>
                    </td>

                    <td className="px-5 py-3 text-xs text-zinc-500">
                      {project._count.comments}
                    </td>

                    <td className="px-5 py-3 text-xs text-zinc-500">
                      {date(project.createdAt)}
                    </td>

                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/${lang}/projects/${project.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-50"
                        >
                          <ExternalLink className="size-3.5" />
                          {t.admin.projects.view}
                        </Link>

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => void handleDelete(project)}
                        >
                          <Trash2 className="size-3.5" />
                          {t.admin.projects.delete}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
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

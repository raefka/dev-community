"use client";

import { useLocale } from "@/lib/i18n/locale-provider";

import type { ProjectSort } from "../types/projects.types";

interface ProjectsFiltersProps {
  search: string;
  setSearch: (value: string) => void;
  tech: string;
  setTech: (value: string) => void;
  techOptions: string[];
  sort: ProjectSort;
  setSort: (value: ProjectSort) => void;
}

export function ProjectsFilters({
  search,
  setSearch,
  tech,
  setTech,
  techOptions,
  sort,
  setSort,
}: ProjectsFiltersProps) {
  const { t } = useLocale();

  return (
    <div className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-5 sm:px-6 md:flex-row md:items-center lg:px-8">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t.projects.searchPlaceholder}
          className="h-10 flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 text-sm text-zinc-900 outline-none transition placeholder:text-zinc-400 focus:border-indigo-300 focus:bg-white focus:ring-3 focus:ring-indigo-500/10"
        />

        <select
          value={tech}
          onChange={(event) => setTech(event.target.value)}
          className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-700 outline-none transition focus:border-indigo-300 focus:ring-3 focus:ring-indigo-500/10"
        >
          <option value="all">{t.projects.allTechnologies}</option>
          {techOptions.map((technology) => (
            <option key={technology} value={technology}>
              {technology}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(event) => setSort(event.target.value as ProjectSort)}
          className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-700 outline-none transition focus:border-indigo-300 focus:ring-3 focus:ring-indigo-500/10"
        >
          <option value="newest">{t.projects.sort.newest}</option>
          <option value="oldest">{t.projects.sort.oldest}</option>
          <option value="title-asc">{t.projects.sort.titleAsc}</option>
        </select>
      </div>
    </div>
  );
}

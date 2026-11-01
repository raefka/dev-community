"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Code2, MessageSquare, Plus, UserRound } from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/features/projects/components/ProjectCard";
import { ProjectsEmptyState } from "@/features/projects/components/ProjectsEmptyState";
import { ProjectsFilters } from "@/features/projects/components/ProjectsFilters";
import { useProjects } from "@/features/projects/hooks/useProjects";

export default function ProjectsPage() {
  const { lang, t } = useLocale();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useUserStore((s) => s.user);

  const {
    projects,
    filteredProjects,
    techOptions,
    search,
    setSearch,
    tech,
    setTech,
    sort,
    setSort,
    loading,
    error,
  } = useProjects();

  const stats = useMemo(() => {
    const developers = new Set(projects.map((project) => project.userId)).size;
    const technologies = new Set(
      projects.flatMap((project) => project.technologies),
    ).size;
    const comments = projects.reduce(
      (total, project) => total + project._count.comments,
      0,
    );

    return {
      projects: projects.length,
      developers,
      technologies,
      comments,
    };
  }, [projects]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm text-zinc-500">{t.projects.loading}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <p className="text-sm font-medium text-zinc-700">
            {t.projects.failedLoad}
          </p>
          <p className="mt-1 text-xs text-zinc-400">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-indigo-500">
                {t.projects.eyebrow}
              </span>
              <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight text-zinc-900">
                {t.projects.title}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
                {t.projects.subtitle}
              </p>
            </div>

            {isAuthenticated && user && (
              <Link href={`/${lang}/addproject`}>
                <Button size="lg">
                  <Plus className="size-4" />
                  {t.projects.addProject}
                </Button>
              </Link>
            )}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              {
                icon: Code2,
                value: stats.projects,
                label: t.projects.stats.projects,
              },
              {
                icon: UserRound,
                value: stats.developers,
                label: t.projects.stats.developers,
              },
              {
                icon: Code2,
                value: stats.technologies,
                label: t.projects.stats.technologies,
              },
              {
                icon: MessageSquare,
                value: stats.comments,
                label: t.projects.stats.comments,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-zinc-100 bg-zinc-50/60 px-4 py-3"
              >
                <stat.icon className="mb-2 size-4 text-indigo-400" />
                <p className="font-serif text-2xl font-medium text-zinc-900">
                  {stat.value}
                </p>
                <p className="mt-0.5 font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ProjectsFilters
        search={search}
        setSearch={setSearch}
        tech={tech}
        setTech={setTech}
        techOptions={techOptions}
        sort={sort}
        setSort={setSort}
      />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {filteredProjects.length === 0 ? (
          <ProjectsEmptyState
            title={t.projects.emptyTitle}
            subtitle={t.projects.emptySubtitle}
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

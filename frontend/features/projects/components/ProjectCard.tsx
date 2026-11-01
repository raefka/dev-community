"use client";

import Link from "next/link";
import { Code2, GitBranch, MessageSquare } from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";

import type { Project } from "../types/projects.types";

function initials(name: string | null) {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

export function ProjectCard({ project }: { project: Project }) {
  const { lang, t } = useLocale();

  const posted = new Date(project.createdAt).toLocaleDateString(lang, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const visibleTech = project.technologies.slice(0, 4);
  const remainingTech = project.technologies.length - visibleTech.length;

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-zinc-100 transition-all hover:-translate-y-0.5 hover:shadow-lg hover:ring-indigo-200">
      <div className="relative flex h-40 items-end overflow-hidden bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-500">
        {project.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.image}
            alt={project.title}
            className="absolute inset-0 h-full w-full object-cover"
          />
        ) : (
          <Code2 className="absolute right-4 top-4 h-20 w-20 text-white/20" />
        )}

        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:20px_20px]" />

        <div className="relative flex w-full items-center justify-between p-3">
          <span className="rounded-full bg-black/30 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white backdrop-blur-sm">
            {project.technologies.length} {t.projects.technologies}
          </span>

          <a
            href={project.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.projects.repo}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50"
          >
            <GitBranch className="h-4 w-4" />
          </a>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="mb-2 text-lg font-semibold leading-6 text-zinc-900">
          <Link
            href={`/${lang}/projects/${project.id}`}
            className="transition-colors hover:text-indigo-600"
          >
            {project.title}
          </Link>
        </h3>

        <p className="mb-4 line-clamp-2 text-sm leading-5 text-zinc-500">
          {project.description || "—"}
        </p>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {visibleTech.map((technology) => (
            <span
              key={technology}
              className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-600"
            >
              {technology}
            </span>
          ))}

          {remainingTech > 0 && (
            <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-500">
              +{remainingTech}
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-4">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-[10px] font-semibold text-indigo-700">
              {project.user.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={project.user.image}
                  alt={project.user.name ?? ""}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials(project.user.name)
              )}
            </span>

            <div className="leading-tight">
              <p className="text-xs font-medium text-zinc-700">
                {project.user.name || "—"}
              </p>
              <p className="text-[10px] text-zinc-400">{posted}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-500">
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3.5 w-3.5" />
              {project._count.comments}
            </span>

            <Link
              href={`/${lang}/projects/${project.id}`}
              className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-indigo-700"
            >
              {t.projects.viewProject}
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

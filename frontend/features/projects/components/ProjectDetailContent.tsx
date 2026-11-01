"use client";

import { Check, Code2 } from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";

import type { ProjectDetail } from "../types/projects.types";

export function ProjectDetailContent({ project }: { project: ProjectDetail }) {
  const { t } = useLocale();

  return (
    <div className="space-y-10">
      <section className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 font-serif text-xl italic text-zinc-900">
          {t.projects.about}
        </h2>
        <p className="whitespace-pre-line text-sm leading-7 text-zinc-600">
          {project.description || "—"}
        </p>
      </section>

      <section>
        <div className="mb-4 flex items-baseline gap-4">
          <h2 className="font-serif text-xl italic text-zinc-900">
            {t.projects.technologies}
          </h2>
          <div className="h-px flex-1 bg-indigo-100" />
          <span className="font-mono text-xs text-zinc-400">
            {project.technologies.length}
          </span>
        </div>

        {project.technologies.length === 0 ? (
          <p className="text-sm text-zinc-400">—</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {project.technologies.map((technology) => (
              <span
                key={technology}
                className="flex items-center gap-1.5 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-1.5 font-mono text-sm font-medium text-indigo-700"
              >
                <Code2 className="size-3.5" />
                {technology}
              </span>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4 flex items-baseline gap-4">
          <h2 className="font-serif text-xl italic text-zinc-900">
            {t.projects.features}
          </h2>
          <div className="h-px flex-1 bg-indigo-100" />
          <span className="font-mono text-xs text-zinc-400">
            {project.features.length}
          </span>
        </div>

        {project.features.length === 0 ? (
          <p className="text-sm text-zinc-400">{t.projects.noFeatures}</p>
        ) : (
          <ul className="space-y-3">
            {project.features.map((feature, index) => (
              <li
                key={`${feature}-${index}`}
                className="flex items-start gap-3 rounded-xl border border-zinc-100 bg-white px-4 py-3 text-sm text-zinc-700 shadow-sm"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <Check className="size-3.5" />
                </span>
                {feature}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

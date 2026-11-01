"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useToast } from "@/app/components/toast";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import { ProjectForm } from "@/features/projects/components/ProjectForm";
import { useProjectForm } from "@/features/projects/hooks/useProjectForm";
import { projectsService } from "@/features/projects/services/projects.service";
import type { ProjectFormValues } from "@/features/projects/types/projects.types";

export default function UpdateProjectPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { lang, t } = useLocale();
  const { showToast } = useToast();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useUserStore((s) => s.user);

  const projectId = Number(params?.id);
  const invalidId = !projectId || Number.isNaN(projectId);

  const [initialData, setInitialData] = useState<ProjectFormValues | null>(
    null,
  );
  const [loading, setLoading] = useState(!invalidId);
  const [error, setError] = useState<string | null>(
    invalidId ? t.projects.detail.notFound : null,
  );

  useEffect(() => {
    if (invalidId) return;

    let cancelled = false;

    projectsService
      .getProjectById(projectId)
      .then((project) => {
        if (cancelled) return;

        if (project.userId !== user?.id) {
          setError(t.projects.form.notAuthorized);
          setLoading(false);
          return;
        }

        setInitialData({
          title: project.title,
          description: project.description ?? "",
          repoUrl: project.repoUrl,
          demoUrl: project.demoUrl ?? "",
          image: project.image ?? "",
          technologies: project.technologies.map((value) => ({ value })),
          features: project.features.map((value) => ({ value })),
        });
        setLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setError(t.projects.detail.notFound);
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    projectId,
    invalidId,
    user?.id,
    t.projects.detail.notFound,
    t.projects.form.notAuthorized,
  ]);

  const { form, saving, serverError, onSubmit } = useProjectForm({
    mode: "update",
    projectId,
    initialData: initialData ?? undefined,
  });

  useEffect(() => {
    if (initialData) {
      form.reset(initialData);
    }
  }, [initialData, form]);

  if (!isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <p className="text-sm font-medium text-zinc-700">
            {t.projects.form.signInRequired}
          </p>
          <button
            onClick={() => router.push(`/${lang}/login`)}
            className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            {t.projects.form.goToLogin}
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (error || !initialData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <p className="text-sm font-medium text-zinc-700">
            {error ?? t.projects.detail.notFound}
          </p>
          <button
            onClick={() => router.push(`/${lang}/projects`)}
            className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            {t.projects.form.backToProjects}
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async () => {
    const success = await onSubmit();

    if (success) {
      showToast(t.projects.form.updated, "success");
      router.push(`/${lang}/projects/${projectId}`);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 flex items-center gap-4">
          <div className="h-px flex-1 bg-indigo-100" />
          <span className="whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
            {t.projects.ownerActions.edit}
          </span>
          <div className="h-px flex-1 bg-indigo-100" />
        </div>

        <ProjectForm
          form={form}
          onSubmit={handleSubmit}
          saving={saving}
          serverError={serverError}
          mode="update"
        />
      </div>
    </main>
  );
}

"use client";

import { useRouter } from "next/navigation";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useToast } from "@/app/components/toast";
import { useAuthStore } from "@/store/authStore";
import { useUserStore } from "@/store/userStore";
import { ProjectForm } from "@/features/projects/components/ProjectForm";
import { useProjectForm } from "@/features/projects/hooks/useProjectForm";

export default function AddProjectPage() {
  const router = useRouter();
  const { lang, t } = useLocale();
  const { showToast } = useToast();

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useUserStore((s) => s.user);

  const { form, saving, serverError, onSubmit } = useProjectForm({
    mode: "create",
  });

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

  const handleSubmit = async () => {
    const success = await onSubmit();

    if (success) {
      showToast(t.projects.form.created, "success");
      router.push(`/${lang}/projects`);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-50 px-4 py-10 sm:px-6 lg:px-10">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 flex items-center gap-4">
          <div className="h-px flex-1 bg-indigo-100" />
          <span className="whitespace-nowrap font-mono text-[11px] font-medium uppercase tracking-[0.25em] text-slate-400">
            {t.projects.eyebrow}
          </span>
          <div className="h-px flex-1 bg-indigo-100" />
        </div>

        <ProjectForm
          form={form}
          onSubmit={handleSubmit}
          saving={saving}
          serverError={serverError}
          mode="create"
        />
      </div>
    </main>
  );
}

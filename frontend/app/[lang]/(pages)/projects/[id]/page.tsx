"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  ChevronLeft,
  GitBranch,
  Link2,
  MessageSquare,
  Pencil,
  Trash2,
} from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useToast } from "@/app/components/toast";
import { useUserStore } from "@/store/userStore";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ProjectComments } from "@/features/projects/components/ProjectComments";
import { ProjectDetailContent } from "@/features/projects/components/ProjectDetailContent";
import { useProjectDetail } from "@/features/projects/hooks/useProjectDetail";

function initials(name: string | null) {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

export default function ProjectDetailPage() {
  const router = useRouter();
  const { lang, t } = useLocale();
  const { showToast } = useToast();
  const currentUser = useUserStore((s) => s.user);

  const {
    project,
    status,
    commenting,
    commentError,
    addComment,
    deleteComment,
    deleteProject,
  } = useProjectDetail();

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-sm text-zinc-500">{t.projects.detail.loading}</p>
      </div>
    );
  }

  if (status === "error" || !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="text-center">
          <p className="text-sm font-medium text-zinc-700">
            {t.projects.detail.notFound}
          </p>
          <Link
            href={`/${lang}/projects`}
            className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            {t.projects.form.backToProjects}
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = currentUser?.id === project.userId;

  const posted = new Date(project.createdAt).toLocaleDateString(lang, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const handleDelete = async () => {
    setDeleting(true);

    try {
      await deleteProject();
      showToast(t.projects.deleteSuccess, "success");
      router.push(`/${lang}/projects`);
    } catch {
      showToast(t.projects.deleteFailed, "error");
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Link
          href={`/${lang}/projects`}
          className="mb-6 inline-flex items-center gap-1 text-sm font-medium text-zinc-500 transition hover:text-indigo-600"
        >
          <ChevronLeft className="size-4" />
          {t.projects.form.backToProjects}
        </Link>

        <header className="overflow-hidden rounded-3xl border border-zinc-100 bg-white shadow-sm">
          <div className="relative h-48 bg-gradient-to-br from-indigo-500 via-violet-500 to-sky-500 sm:h-56">
            {project.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={project.image}
                alt={project.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}

            <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle,white_1px,transparent_1px)] [background-size:24px_24px]" />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h1 className="font-serif text-3xl font-medium tracking-tight text-zinc-900 sm:text-4xl">
                  {project.title}
                </h1>

                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-zinc-500">
                  <Link
                    href={`/${lang}/profile/${project.userId}`}
                    className="flex items-center gap-2 transition hover:text-indigo-600"
                  >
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
                    <span>
                      {t.projects.by}{" "}
                      <span className="font-medium text-zinc-700">
                        {project.user.name || "—"}
                      </span>
                    </span>
                  </Link>

                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-4 text-zinc-400" />
                    {posted}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <MessageSquare className="size-4 text-zinc-400" />
                    {project._count.comments}
                  </span>
                </div>
              </div>

              {isOwner && (
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`/${lang}/updateproject/${project.id}`}>
                    <Button variant="outline">
                      <Pencil className="size-4" />
                      {t.projects.ownerActions.edit}
                    </Button>
                  </Link>

                  <Button
                    variant="outline"
                    onClick={() => setDeleteOpen(true)}
                    className="border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="size-4" />
                    {t.projects.ownerActions.delete}
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
              >
                <GitBranch className="size-4" />
                {t.projects.repo}
              </a>

              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Link2 className="size-4" />
                  {t.projects.demo}
                </a>
              )}
            </div>
          </div>
        </header>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-8 lg:col-span-2">
            <ProjectDetailContent project={project} />

            <ProjectComments
              comments={project.comments}
              commenting={commenting}
              error={commentError}
              onAdd={addComment}
              onDelete={deleteComment}
            />
          </div>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                {t.projects.stats.projects}
              </p>
              <p className="mt-1 font-serif text-3xl font-medium text-zinc-900">
                {project.technologies.length}
              </p>
              <p className="text-sm text-zinc-500">
                {t.projects.technologies}
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-100 bg-white p-5 shadow-sm">
              <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                {t.projects.stats.comments}
              </p>
              <p className="mt-1 font-serif text-3xl font-medium text-zinc-900">
                {project._count.comments}
              </p>
              <p className="text-sm text-zinc-500">{t.projects.comments}</p>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-5">
              <p className="font-mono text-[10px] uppercase tracking-widest text-indigo-400">
                {t.projects.by}
              </p>
              <Link
                href={`/${lang}/profile/${project.userId}`}
                className="mt-3 flex items-center gap-3 transition hover:text-indigo-700"
              >
                <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white">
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
                <span>
                  <span className="block text-sm font-medium text-zinc-800">
                    {project.user.name || "—"}
                  </span>
                  {project.user.githubLink && (
                    <span className="block text-xs text-indigo-600">
                      GitHub
                    </span>
                  )}
                </span>
              </Link>
            </div>
          </aside>
        </div>
      </div>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t.projects.ownerActions.deleteTitle}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t.projects.ownerActions.deleteDescription.replace(
                "{title}",
                project.title,
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>
              {t.projects.ownerActions.cancel}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {deleting
                ? t.projects.ownerActions.deleting
                : t.projects.ownerActions.confirm}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

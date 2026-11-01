"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, MessageSquare, Trash2 } from "lucide-react";

import { useLocale } from "@/lib/i18n/locale-provider";
import { useUserStore } from "@/store/userStore";
import { Button } from "@/components/ui/button";

import type { ProjectComment } from "../types/projects.types";

interface ProjectCommentsProps {
  comments: ProjectComment[];
  commenting: boolean;
  error: string | null;
  onAdd: (content: string) => Promise<boolean>;
  onDelete: (commentId: number) => Promise<boolean>;
}

function initials(name: string | null) {
  if (!name) return "?";
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

export function ProjectComments({
  comments,
  commenting,
  error,
  onAdd,
  onDelete,
}: ProjectCommentsProps) {
  const { lang, t } = useLocale();
  const currentUser = useUserStore((s) => s.user);

  const [content, setContent] = useState("");
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!content.trim()) return;

    const success = await onAdd(content);
    if (success) {
      setContent("");
    }
  };

  const handleDelete = async (commentId: number) => {
    setDeletingId(commentId);
    await onDelete(commentId);
    setDeletingId(null);
  };

  return (
    <section className="rounded-2xl border border-zinc-100 bg-white p-6 shadow-sm">
      <div className="mb-5 flex items-center gap-2">
        <MessageSquare className="size-5 text-indigo-500" />
        <h2 className="font-serif text-xl italic text-zinc-900">
          {t.projects.comments}
        </h2>
        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-600">
          {comments.length}
        </span>
      </div>

      {currentUser ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            rows={3}
            maxLength={1000}
            placeholder={t.projects.comment.placeholder}
            className="flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />

          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-zinc-400">{content.length}/1000</span>
            <Button type="submit" disabled={commenting || !content.trim()}>
              {commenting ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <MessageSquare className="size-4" />
              )}
              {commenting
                ? t.projects.comment.submitting
                : t.projects.comment.submit}
            </Button>
          </div>
        </form>
      ) : (
        <div className="mb-6 flex flex-col items-start gap-2 rounded-xl bg-indigo-50/60 px-4 py-3 text-sm text-indigo-700 sm:flex-row sm:items-center sm:justify-between">
          <span>{t.projects.comment.signIn}</span>
          <Link
            href={`/${lang}/login`}
            className="font-medium underline underline-offset-4"
          >
            {t.projects.comment.signInCta}
          </Link>
        </div>
      )}

      {comments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-zinc-200 px-4 py-8 text-center text-sm text-zinc-400">
          {t.projects.comment.empty}
        </p>
      ) : (
        <ul className="space-y-4">
          {comments.map((comment) => {
            const isAuthor = currentUser?.id === comment.userId;

            const posted = new Date(comment.createdAt).toLocaleString(lang, {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <li
                key={comment.id}
                className="flex gap-3 rounded-xl border border-zinc-100 px-4 py-3"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 text-xs font-semibold text-indigo-700">
                  {comment.user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={comment.user.image}
                      alt={comment.user.name ?? ""}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials(comment.user.name)
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-sm font-medium text-zinc-800">
                        {comment.user.name || "—"}
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        {posted}
                      </span>
                    </div>

                    {isAuthor && (
                      <button
                        type="button"
                        onClick={() => handleDelete(comment.id)}
                        disabled={deletingId === comment.id}
                        aria-label={t.projects.comment.delete}
                        className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        {deletingId === comment.id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <Trash2 className="size-4" />
                        )}
                      </button>
                    )}
                  </div>

                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-zinc-600">
                    {comment.content}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

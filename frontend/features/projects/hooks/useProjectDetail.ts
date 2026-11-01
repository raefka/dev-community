"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";

import { projectsService } from "../services/projects.service";

import type { ProjectDetail } from "../types/projects.types";

export function useProjectDetail() {
  const params = useParams<{ id: string }>();
  const projectId = Number(params?.id);
  const invalidId = !projectId || Number.isNaN(projectId);

  const [project, setProject] = useState<ProjectDetail | null>(null);
  const [status, setStatus] = useState<"loading" | "error" | "ready">(
    invalidId ? "error" : "loading",
  );
  const [commenting, setCommenting] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  useEffect(() => {
    if (invalidId) return;

    let cancelled = false;

    projectsService
      .getProjectById(projectId)
      .then((data) => {
        if (cancelled) return;
        setProject(data);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setStatus("error");
      });

    return () => {
      cancelled = true;
    };
  }, [projectId, invalidId]);

  const addComment = useCallback(
    async (content: string) => {
      if (!content.trim()) return false;

      setCommenting(true);
      setCommentError(null);

      try {
        const comment = await projectsService.addComment(projectId, content);

        setProject((prev) =>
          prev
            ? {
                ...prev,
                comments: [comment, ...prev.comments],
                _count: { comments: prev._count.comments + 1 },
              }
            : prev,
        );

        return true;
      } catch (err) {
        setCommentError(
          err instanceof Error ? err.message : "Failed to post comment",
        );
        return false;
      } finally {
        setCommenting(false);
      }
    },
    [projectId],
  );

  const deleteComment = useCallback(
    async (commentId: number) => {
      try {
        await projectsService.deleteComment(projectId, commentId);

        setProject((prev) =>
          prev
            ? {
                ...prev,
                comments: prev.comments.filter(
                  (comment) => comment.id !== commentId,
                ),
                _count: {
                  comments: Math.max(0, prev._count.comments - 1),
                },
              }
            : prev,
        );

        return true;
      } catch (err) {
        setCommentError(
          err instanceof Error ? err.message : "Failed to delete comment",
        );
        return false;
      }
    },
    [projectId],
  );

  const deleteProject = useCallback(async () => {
    await projectsService.deleteProject(projectId);
  }, [projectId]);

  return {
    project,
    projectId,
    status,
    commenting,
    commentError,
    addComment,
    deleteComment,
    deleteProject,
  };
}

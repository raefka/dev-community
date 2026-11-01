"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { projectsService } from "../services/projects.service";

import type { Project, ProjectSort } from "../types/projects.types";

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState("");
  const [tech, setTech] = useState("all");
  const [sort, setSort] = useState<ProjectSort>("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    projectsService
      .getProjects()
      .then((data) => {
        if (cancelled) return;
        setProjects(data);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Failed to load projects");
      })
      .finally(() => {
        if (cancelled) return;
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const refetch = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await projectsService.getProjects();
      setProjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }, []);

  const techOptions = useMemo(() => {
    const counts = new Map<string, number>();

    projects.forEach((project) => {
      project.technologies.forEach((technology) => {
        counts.set(technology, (counts.get(technology) ?? 0) + 1);
      });
    });

    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name]) => name);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = projects.filter((project) => {
      if (tech !== "all" && !project.technologies.includes(tech)) {
        return false;
      }

      if (!query) return true;

      return (
        project.title.toLowerCase().includes(query) ||
        (project.description ?? "").toLowerCase().includes(query) ||
        project.technologies.some((technology) =>
          technology.toLowerCase().includes(query),
        )
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "title-asc":
          return a.title.localeCompare(b.title);
        case "newest":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [projects, search, tech, sort]);

  return {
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
    refetch,
    removeProject: (projectId: number) =>
      setProjects((prev) => prev.filter((project) => project.id !== projectId)),
  };
}

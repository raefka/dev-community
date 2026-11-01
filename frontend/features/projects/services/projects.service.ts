import { apiFetch } from "@/lib/api";

import type {
  Project,
  ProjectComment,
  ProjectDetail,
  ProjectFormValues,
  ProjectsResponse,
} from "../types/projects.types";

function toPayload(values: ProjectFormValues) {
  return {
    title: values.title.trim(),
    description: values.description.trim() || null,
    repoUrl: values.repoUrl.trim(),
    demoUrl: values.demoUrl.trim() || null,
    image: values.image.trim() || null,
    technologies: values.technologies
      .map((item) => item.value.trim())
      .filter(Boolean),
    features: values.features
      .map((item) => item.value.trim())
      .filter(Boolean),
  };
}

export const projectsService = {
  async getProjects(search?: string, tech?: string): Promise<Project[]> {
    const params = new URLSearchParams({ limit: "100" });

    if (search?.trim()) params.set("search", search.trim());
    if (tech?.trim()) params.set("tech", tech.trim());

    const response = await apiFetch<ProjectsResponse>(
      `/projects?${params.toString()}`,
    );

    return response.data;
  },

  getProjectById(id: number): Promise<ProjectDetail> {
    return apiFetch<ProjectDetail>(`/projects/${id}`);
  },

  async createProject(values: ProjectFormValues): Promise<Project> {
    return apiFetch<Project>("/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toPayload(values)),
    });
  },

  async updateProject(
    id: number,
    values: ProjectFormValues,
  ): Promise<Project> {
    return apiFetch<Project>(`/projects/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(toPayload(values)),
    });
  },

  async deleteProject(id: number): Promise<void> {
    await apiFetch(`/projects/${id}`, { method: "DELETE" });
  },

  async addComment(projectId: number, content: string): Promise<ProjectComment> {
    return apiFetch<ProjectComment>(`/projects/${projectId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim() }),
    });
  },

  async deleteComment(
    projectId: number,
    commentId: number,
  ): Promise<void> {
    await apiFetch(`/projects/${projectId}/comments/${commentId}`, {
      method: "DELETE",
    });
  },
};

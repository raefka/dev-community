import { apiFetch } from "@/lib/api";

import type {
  AdminEvent,
  AdminProject,
  AdminRole,
  AdminStats,
  AdminUser,
  Paginated,
} from "../types/admin.types";

function buildQuery(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  }

  const query = search.toString();
  return query ? `?${query}` : "";
}

export const adminService = {
  getStats(): Promise<AdminStats> {
    return apiFetch<AdminStats>("/admin/stats");
  },

  getUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: AdminRole | "ALL";
  }): Promise<Paginated<AdminUser>> {
    return apiFetch<Paginated<AdminUser>>(
      `/admin/users${buildQuery({
        page: params.page,
        limit: params.limit,
        search: params.search,
        role: params.role === "ALL" ? undefined : params.role,
      })}`,
    );
  },

  updateUserRole(id: number, role: AdminRole): Promise<AdminUser> {
    return apiFetch<AdminUser>(`/admin/users/${id}/role`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
  },

  deleteUser(id: number): Promise<void> {
    return apiFetch<void>(`/admin/users/${id}`, { method: "DELETE" });
  },

  getProjects(params: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<Paginated<AdminProject>> {
    return apiFetch<Paginated<AdminProject>>(
      `/admin/projects${buildQuery({
        page: params.page,
        limit: params.limit,
        search: params.search,
      })}`,
    );
  },

  deleteProject(id: number): Promise<void> {
    return apiFetch<void>(`/admin/projects/${id}`, { method: "DELETE" });
  },

  getEvents(params: {
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<Paginated<AdminEvent>> {
    return apiFetch<Paginated<AdminEvent>>(
      `/admin/events${buildQuery({
        page: params.page,
        limit: params.limit,
        search: params.search,
      })}`,
    );
  },

  deleteEvent(id: number): Promise<void> {
    return apiFetch<void>(`/admin/events/${id}`, { method: "DELETE" });
  },
};

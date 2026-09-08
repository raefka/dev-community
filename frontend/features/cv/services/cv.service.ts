import { apiFetch, API_BASE } from "@/lib/api";
import type { CvAnalysis, CvAnalysisListEntry } from "../types/cv.types";

export const cvService = {
  async analyzeCv(file: File): Promise<CvAnalysis> {
    const formData = new FormData();
    formData.append("cv", file);

    const res = await fetch(`${API_BASE}/cv/analyze`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      const message =
        (typeof body?.message === "string" && body.message) ||
        (Array.isArray(body?.message) && body.message[0]) ||
        `Upload failed with status ${res.status}`;
      throw new Error(message);
    }

    return res.json();
  },

  async getAnalyses(): Promise<CvAnalysisListEntry[]> {
    return apiFetch<CvAnalysisListEntry[]>("/cv/analyses");
  },

  async getAnalysis(id: number): Promise<CvAnalysis> {
    return apiFetch<CvAnalysis>(`/cv/analyses/${id}`);
  },
};

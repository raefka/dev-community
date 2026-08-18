import { apiFetch, API_BASE } from "@/lib/api";

import type {
  LoginCredentials,
  LoginResponse,
} from "../types/login.types";

export const loginService = {
  async login(
    credentials: LoginCredentials,
  ): Promise<LoginResponse> {
    return apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(credentials),
    });
  },

  googleLogin(): void {
    window.location.href = `${API_BASE}/auth/google`;
  },
};
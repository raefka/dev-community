import { API_BASE } from "@/lib/api";

import type {
  SignupCredentials,
  SignupResponse,
} from "../types/signup.types";

export const signupService = {
  async signup(
    credentials: SignupCredentials,
  ): Promise<SignupResponse> {
    const response = await fetch(
      `${API_BASE}/auth/signup`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(credentials),
      },
    );

    const data: SignupResponse = await response.json();

    if (!response.ok) {
      const message = Array.isArray(data.message)
        ? data.message[0]
        : data.message;

      throw new Error(message || "Registration failed");
    }

    return data;
  },
};
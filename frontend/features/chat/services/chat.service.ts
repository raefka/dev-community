import { apiFetch } from "@/lib/api";

import type { Channel, Message } from "../types/chat.types";

export const chatService = {
  async getChannels(): Promise<Channel[]> {
    return apiFetch<Channel[]>("/channels");
  },

  async getMessages(channelId: number): Promise<Message[]> {
    return apiFetch<Message[]>(`/channels/${channelId}/messages`);
  },

  async createChannel(data: {
    name: string;
    description: string;
    userId: number;
  }): Promise<void> {
    await apiFetch("/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  },

  async joinChannel(
    channelId: number,
    userId: number,
  ): Promise<void> {
    await apiFetch(`/channels/${channelId}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
  },

  async leaveChannel(
    channelId: number,
    userId: number,
  ): Promise<void> {
    await apiFetch(`/channels/${channelId}/leave`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    });
  },

  async getTelegramLinkToken(): Promise<string> {
    const data = await apiFetch<{ token: string }>(
      "/telegram/link-token",
      { method: "POST" },
    );

    return data.token;
  },
};

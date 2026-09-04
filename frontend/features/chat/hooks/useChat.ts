"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";

import { useToast } from "@/app/components/toast";
import { useLocale } from "@/lib/i18n/locale-provider";
import { refreshAccessToken, CHAT_WS_URL } from "@/lib/api";
import { useUserStore } from "@/store/userStore";
import { useAuthStore } from "@/store/authStore";

import { chatService } from "../services/chat.service";

import type { Channel, Message } from "../types/chat.types";

export function useChat() {
  const { lang, dir, t } = useLocale();

  const currentUser = useUserStore((s) => s.user);
  const authLoading = useAuthStore((s) => s.isLoading);

  const [channels, setChannels] = useState<Channel[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(false);
  const [activeChannel, setActiveChannel] =
    useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  const socketRef = useRef<Socket | null>(null);

  const [input, setInput] = useState("");
  const [channelInput, setChannelInput] = useState("");
  const [channelDesc, setChannelDesc] = useState("");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [telegramToken, setTelegramToken] = useState<
    string | null
  >(null);
  const [telegramCopied, setTelegramCopied] = useState(false);

  const { showToast } = useToast();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  useEffect(() => {
    if (!currentUser) return;

    const s = io(CHAT_WS_URL, {
      withCredentials: true,
    });

    socketRef.current = s;

    s.on("new-message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    s.on("error", (err: string) => {
      if (
        typeof err === "string" &&
        /token|authenticated|auth/i.test(err)
      ) {
        refreshAccessToken().then((ok) => {
          if (ok) {
            s.disconnect();
            s.connect();
          }
        });
      } else {
        showToast(err);
      }
    });

    return () => {
      s.disconnect();
      socketRef.current = null;
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const fetchChannels = async () => {
    setLoadingChannels(true);

    try {
      const data = await chatService.getChannels();

      setChannels(data);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t.chat.failedLoadChannels,
      );
    } finally {
      setLoadingChannels(false);
    }
  };

  useEffect(() => {
    if (!currentUser) return;

    void Promise.resolve().then(fetchChannels);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser]);

  const isMember = (ch: Channel) =>
    ch.members.some((m) => m.user.id === currentUser?.id);

  const myChannels = useMemo(
    () => channels.filter((ch) => isMember(ch)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [channels, currentUser],
  );

  const discoverChannels = useMemo(
    () => channels.filter((ch) => !isMember(ch)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [channels, currentUser],
  );

  const query = search.trim().toLowerCase();

  const filteredMy = useMemo(
    () =>
      query
        ? myChannels.filter(
            (c) =>
              c.name.toLowerCase().includes(query) ||
              c.description?.toLowerCase().includes(query),
          )
        : myChannels,
    [query, myChannels],
  );

  const filteredDiscover = useMemo(
    () =>
      query
        ? discoverChannels.filter(
            (c) =>
              c.name.toLowerCase().includes(query) ||
              c.description?.toLowerCase().includes(query),
          )
        : discoverChannels,
    [query, discoverChannels],
  );

  const selectChannel = async (ch: Channel) => {
    setActiveChannel(ch);
    setSidebarOpen(false);

    try {
      setMessages(
        await chatService.getMessages(ch.id),
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t.chat.failedLoadMessages,
      );
    }

    if (isMember(ch)) {
      socketRef.current?.emit("join-channel", {
        channelId: ch.id,
      });
    }
  };

  const createChannel = async () => {
    if (!channelInput.trim()) return;

    try {
      await chatService.createChannel({
        name: channelInput,
        description: channelDesc,
        userId: currentUser!.id,
      });

      setChannelInput("");
      setChannelDesc("");

      fetchChannels();
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t.chat.failedCreateChannel,
      );
    }
  };

  const joinChannel = async (channelId: number) => {
    try {
      await chatService.joinChannel(
        channelId,
        currentUser!.id,
      );

      fetchChannels();
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t.chat.failedJoinChannel,
      );
    }
  };

  const leaveChannel = async (channelId: number) => {
    try {
      await chatService.leaveChannel(
        channelId,
        currentUser!.id,
      );

      socketRef.current?.emit("leave-channel", {
        channelId,
      });

      if (activeChannel?.id === channelId) {
        setActiveChannel(null);
        setMessages([]);
      }

      fetchChannels();
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t.chat.failedLeaveChannel,
      );
    }
  };

  const sendMessage = () => {
    if (!input.trim() || !activeChannel) return;

    socketRef.current?.emit("send-message", {
      channelId: activeChannel.id,
      content: input,
    });

    setInput("");
  };

  const copyTelegramToken = async () => {
    try {
      await navigator.clipboard.writeText(telegramToken!);

      setTelegramCopied(true);

      setTimeout(() => {
        setTelegramCopied(false);
      }, 2000);
    } catch {
      showToast(t.chat.failedLinkToken);
    }
  };

  const generateTelegramToken = async () => {
    try {
      const token =
        await chatService.getTelegramLinkToken();

      setTelegramToken(token);
    } catch {
      showToast(t.chat.failedLinkToken);
    }
  };

  const rtl = dir === "rtl";

  return {
    currentUser,
    authLoading,
    channels,
    loadingChannels,
    activeChannel,
    messages,
    input,
    setInput,
    channelInput,
    setChannelInput,
    channelDesc,
    setChannelDesc,
    search,
    setSearch,
    sidebarOpen,
    setSidebarOpen,
    telegramToken,
    telegramCopied,
    messagesEndRef,
    myChannels,
    discoverChannels,
    filteredMy,
    filteredDiscover,
    isMember,
    selectChannel,
    createChannel,
    joinChannel,
    leaveChannel,
    sendMessage,
    copyTelegramToken,
    generateTelegramToken,
    rtl,
    lang,
    t,
  };
}

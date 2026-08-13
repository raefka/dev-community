"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { io, Socket } from "socket.io-client";
import {
  Hash,
  Users,
  Send,
  Search,
  UserRound,
  Compass,
  Sparkles,
  MessageSquare,
  Copy,
  Check,
  Loader2,
  Menu,
  Plus,
  LogOut,
} from "lucide-react";

import { useToast } from "@/app/components/toast";
import { useLocale } from "@/lib/i18n/locale-provider";
import {
  apiFetch,
  getAccessToken,
  setAccessToken,
  refreshAccessToken,
  decodeToken,
} from "@/lib/api";

const WS = "http://localhost:3002";

type User = {
  id: number;
  email: string;
  name: string | null;
};

type Channel = {
  id: number;
  name: string;
  description: string | null;
  members: { user: User }[];
  _count: { messages: number };
};

type Message = {
  id: number;
  content: string;
  user: User;
  createdAt: string;
};

function initialsOf(u: User): string {
  if (u.name) {
    return u.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("");
  }

  return u.email.slice(0, 2).toUpperCase();
}

function initialsColor(u: User): string {
  const palette = [
    "from-indigo-500 to-violet-500",
    "from-emerald-500 to-teal-500",
    "from-rose-500 to-pink-500",
    "from-amber-500 to-orange-500",
    "from-sky-500 to-cyan-500",
    "from-fuchsia-500 to-purple-500",
  ];

  const idx = Math.abs(u.id) % palette.length;

  return palette[idx];
}

export default function ChatClient() {
  const { lang, dir, t } = useLocale();

  /*
   * IMPORTANT:
   *
   * Do NOT initialize the token with getAccessToken().
   *
   * getAccessToken() can depend on browser storage, which means:
   *
   * Server -> token = null
   * Client -> token = actual token
   *
   * That causes a hydration mismatch.
   *
   * We therefore start with null and retrieve the token
   * inside useEffect().
   */
  const [token, setToken] = useState<string | null>(null);

  /*
   * This prevents us from displaying the "not authenticated"
   * UI before we have finished checking the browser's auth state.
   */
  const [authLoading, setAuthLoading] = useState(true);

  const [channels, setChannels] = useState<Channel[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(false);
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);

  const socketRef = useRef<Socket | null>(null);

  const [input, setInput] = useState("");
  const [channelInput, setChannelInput] = useState("");
  const [channelDesc, setChannelDesc] = useState("");
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [telegramToken, setTelegramToken] = useState<string | null>(null);
  const [telegramCopied, setTelegramCopied] = useState(false);

  const { showToast } = useToast();

  /*
   * Decode the token only after we have one.
   */
  const user = token
    ? (() => {
        const payload = decodeToken(token);

        return payload
          ? {
              id: payload.sub,
              email: payload.email,
            }
          : null;
      })()
    : null;

  /*
   * ============================================================
   * AUTH INITIALIZATION
   * ============================================================
   *
   * This runs ONLY in the browser.
   *
   * Order:
   *
   * 1. Check accessToken from URL.
   * 2. Check accessToken from localStorage/session storage.
   * 3. Try refresh token.
   * 4. Finish authentication loading.
   */
  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        /*
         * ------------------------------------------------------
         * 1. Check token from URL
         * ------------------------------------------------------
         *
         * Example:
         * /en/chat?accessToken=xxxxx
         */
        const params = new URLSearchParams(window.location.search);
        const urlToken = params.get("accessToken");

        if (urlToken) {
          setAccessToken(urlToken);

          if (mounted) {
            setToken(urlToken);
          }

          /*
           * Remove the token from the URL after storing it.
           */
          window.history.replaceState(
            {},
            "",
            `/${lang}/chat`
          );

          return;
        }

        /*
         * ------------------------------------------------------
         * 2. Check existing access token
         * ------------------------------------------------------
         */
        const storedToken = getAccessToken();

        if (storedToken) {
          if (mounted) {
            setToken(storedToken);
          }

          return;
        }

        /*
         * ------------------------------------------------------
         * 3. Try to refresh the access token
         * ------------------------------------------------------
         */
        const newToken = await refreshAccessToken();

        if (newToken && mounted) {
          setToken(newToken);
        }
      } catch (error) {
        console.error("Authentication initialization failed:", error);
      } finally {
        if (mounted) {
          setAuthLoading(false);
        }
      }
    };

    void initializeAuth();

    return () => {
      mounted = false;
    };
  }, [lang]);

  /*
   * ============================================================
   * AUTO SCROLL
   * ============================================================
   */
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  /*
   * ============================================================
   * SOCKET.IO
   * ============================================================
   */
  useEffect(() => {
    if (!token || !user) return;

    const s = io(WS, {
      auth: {
        token,
      },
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
        refreshAccessToken().then((newToken) => {
          if (newToken) {
            setToken(newToken);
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
  }, [token]);

  /*
   * ============================================================
   * FETCH CHANNELS
   * ============================================================
   */
  const fetchChannels = async () => {
    setLoadingChannels(true);

    try {
      const data = await apiFetch<Channel[]>("/channels");

      setChannels(data);
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t.chat.failedLoadChannels
      );
    } finally {
      setLoadingChannels(false);
    }
  };

  /*
   * Fetch channels when authentication is ready.
   */
  useEffect(() => {
    if (!token) return;

    void Promise.resolve().then(fetchChannels);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  /*
   * ============================================================
   * CHANNEL FILTERING
   * ============================================================
   */
  const isMember = (ch: Channel) =>
    ch.members.some((m) => m.user.id === user?.id);

  const myChannels = useMemo(
    () => channels.filter((ch) => isMember(ch)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [channels, user]
  );

  const discoverChannels = useMemo(
    () => channels.filter((ch) => !isMember(ch)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [channels, user]
  );

  const query = search.trim().toLowerCase();

  const filteredMy = useMemo(
    () =>
      query
        ? myChannels.filter(
            (c) =>
              c.name.toLowerCase().includes(query) ||
              c.description?.toLowerCase().includes(query)
          )
        : myChannels,
    [query, myChannels]
  );

  const filteredDiscover = useMemo(
    () =>
      query
        ? discoverChannels.filter(
            (c) =>
              c.name.toLowerCase().includes(query) ||
              c.description?.toLowerCase().includes(query)
          )
        : discoverChannels,
    [query, discoverChannels]
  );

  /*
   * ============================================================
   * SELECT CHANNEL
   * ============================================================
   */
  const selectChannel = async (ch: Channel) => {
    setActiveChannel(ch);
    setSidebarOpen(false);

    try {
      setMessages(
        await apiFetch<Message[]>(
          `/channels/${ch.id}/messages`
        )
      );
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t.chat.failedLoadMessages
      );
    }

    if (isMember(ch)) {
      socketRef.current?.emit("join-channel", {
        channelId: ch.id,
      });
    }
  };

  /*
   * ============================================================
   * CREATE CHANNEL
   * ============================================================
   */
  const createChannel = async () => {
    if (!channelInput.trim()) return;

    try {
      await apiFetch("/channels", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: channelInput,
          description: channelDesc,
          userId: user!.id,
        }),
      });

      setChannelInput("");
      setChannelDesc("");

      fetchChannels();
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t.chat.failedCreateChannel
      );
    }
  };

  /*
   * ============================================================
   * JOIN CHANNEL
   * ============================================================
   */
  const joinChannel = async (channelId: number) => {
    try {
      await apiFetch(`/channels/${channelId}/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user!.id,
        }),
      });

      fetchChannels();
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : t.chat.failedJoinChannel
      );
    }
  };

  /*
   * ============================================================
   * LEAVE CHANNEL
   * ============================================================
   */
  const leaveChannel = async (channelId: number) => {
    try {
      await apiFetch(`/channels/${channelId}/leave`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId: user!.id,
        }),
      });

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
          : t.chat.failedLeaveChannel
      );
    }
  };

  /*
   * ============================================================
   * SEND MESSAGE
   * ============================================================
   */
  const sendMessage = () => {
    if (!input.trim() || !activeChannel) return;

    socketRef.current?.emit("send-message", {
      channelId: activeChannel.id,
      content: input,
    });

    setInput("");
  };

  /*
   * ============================================================
   * TELEGRAM TOKEN
   * ============================================================
   */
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

  /*
   * ============================================================
   * SIDEBAR
   * ============================================================
   */
  const rtl = dir === "rtl";

  const drawerHidden = rtl
    ? "translate-x-full"
    : "-translate-x-full";

  /*
   * ============================================================
   * AUTH LOADING
   * ============================================================
   *
   * Important for hydration:
   *
   * The server and client's initial render both see:
   *
   * authLoading = true
   *
   * So they generate identical HTML.
   */
  if (authLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  /*
   * ============================================================
   * NOT AUTHENTICATED
   * ============================================================
   */
  if (!token) {
    return (
      <div className="relative flex h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-slate-950 px-6">
        <div className="pointer-events-none absolute inset-0 [background-image:radial-gradient(circle_at_20%_20%,rgba(99,102,241,0.25),transparent_45%),radial-gradient(circle_at_80%_80%,rgba(139,92,246,0.2),transparent_45%)]" />

        <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 text-center backdrop-blur-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30">
            <Sparkles className="h-7 w-7 text-white" />
          </div>

          <h1 className="mt-5 text-xl font-bold text-white">
            {t.chat.signInRequired}
          </h1>

          <Link
            href={`/${lang}/login`}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-indigo-600/25 transition hover:brightness-110 active:scale-[0.98]"
          >
            <LogOut className="h-4 w-4" />

            {t.chat.signInCta}
          </Link>
        </div>
      </div>
    );
  }

  /*
   * ============================================================
   * CHAT UI
   * ============================================================
   */
  return (
    <div className="relative flex h-[calc(100vh-4rem)] overflow-hidden bg-zinc-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="absolute inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`absolute inset-y-0 start-0 z-30 flex w-80 max-w-[85vw] transform flex-col bg-slate-950 transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : drawerHidden
        }`}
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-slate-800/70 px-4 py-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-md shadow-indigo-500/25">
            <Hash className="h-5 w-5 text-white" />
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-sm font-bold text-white">
              {t.chat.channels}
            </h1>

            <p className="flex items-center gap-1.5 truncate text-xs text-slate-400">
              <UserRound className="h-3.5 w-3.5 shrink-0 text-indigo-400" />

              {user?.email}
            </p>
          </div>

          <button
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        {/* Search */}
        <div className="px-4 py-3">
          <div className="relative">
            <Search className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pe-3 ps-9 text-sm text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              placeholder={t.chat.searchChannels}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Channel lists */}
        <div className="flex-1 space-y-5 overflow-y-auto px-3 pb-3">
          {/* Your channels */}
          <div>
            <div className="flex items-center justify-between px-2 py-1.5">
              <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <UserRound className="h-3.5 w-3.5 text-indigo-400" />

                {t.chat.yourChannels}
              </span>

              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                {myChannels.length}
              </span>
            </div>

            {loadingChannels ? (
              <div className="flex items-center gap-2 px-2 py-3 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />

                {t.chat.loadingChannels}
              </div>
            ) : filteredMy.length === 0 ? (
              <p className="px-2 py-2 text-xs leading-relaxed text-slate-500">
                {t.chat.noChannelsYet}
              </p>
            ) : (
              <div className="space-y-1">
                {filteredMy.map((ch) => {
                  const active =
                    activeChannel?.id === ch.id;

                  return (
                    <div
                      key={ch.id}
                      className={`group flex cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2.5 transition-colors ${
                        active
                          ? "bg-indigo-500/15 ring-1 ring-indigo-500/40"
                          : "hover:bg-slate-800/60"
                      }`}
                      onClick={() => selectChannel(ch)}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                          active
                            ? "bg-indigo-500/25 text-indigo-300"
                            : "bg-slate-800 text-slate-300"
                        }`}
                      >
                        <Hash className="h-4 w-4" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`truncate text-sm font-medium ${
                            active
                              ? "text-white"
                              : "text-slate-200"
                          }`}
                        >
                          {ch.name}
                        </p>

                        {ch.description && (
                          <p className="truncate text-xs text-slate-500">
                            {ch.description}
                          </p>
                        )}
                      </div>

                      {ch._count.messages > 0 && (
                        <span
                          className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            active
                              ? "bg-indigo-500/25 text-indigo-200"
                              : "bg-slate-800 text-slate-400"
                          }`}
                        >
                          {ch._count.messages}{" "}
                          {t.chat.messagesShort}
                        </span>
                      )}

                      <button
                        className="shrink-0 rounded-lg p-1 text-slate-500 opacity-0 transition hover:bg-red-500/20 hover:text-red-400 group-hover:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          leaveChannel(ch.id);
                        }}
                        aria-label={t.chat.leave}
                        title={t.chat.leave}
                      >
                        <LogOut className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Discover */}
          <div>
            <div className="flex items-center justify-between px-2 py-1.5">
              <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <Compass className="h-3.5 w-3.5 text-emerald-400" />

                {t.chat.discoverChannels}
              </span>

              <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                {discoverChannels.length}
              </span>
            </div>

            {filteredDiscover.length === 0 ? (
              <p className="px-2 py-2 text-xs text-slate-500">
                {t.chat.noChannelsYet}
              </p>
            ) : (
              <div className="space-y-1">
                {filteredDiscover.map((ch) => (
                  <div
                    key={ch.id}
                    className="rounded-xl bg-slate-900/60 p-2.5 ring-1 ring-slate-800/70"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                        <Hash className="h-4 w-4" />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-slate-200">
                          {ch.name}
                        </p>

                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <Users className="h-3 w-3" />

                          {ch.members.length}{" "}
                          {t.chat.members}
                        </p>
                      </div>

                      <button
                        className="shrink-0 rounded-lg bg-emerald-500/15 px-2.5 py-1.5 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500 hover:text-white"
                        onClick={() => joinChannel(ch.id)}
                      >
                        {t.chat.join}
                      </button>
                    </div>

                    {ch.description && (
                      <p className="mt-1.5 truncate pl-10.5 text-xs text-slate-500">
                        {ch.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Telegram link */}
        <div className="border-t border-slate-800/70 p-3">
          {telegramToken ? (
            <div className="rounded-xl bg-slate-900/70 p-3 text-xs ring-1 ring-slate-800/70">
              <p className="mb-1 font-medium text-slate-200">
                {t.chat.telegramLinkToken}
              </p>

              <code className="block break-all rounded-lg bg-slate-800 px-2 py-1.5 font-mono text-slate-300">
                {telegramToken}
              </code>

              <p className="mt-2 text-slate-400">
                {t.chat.sendTokenToBot}{" "}
                <span className="font-medium text-slate-200">
                  @DevCommunityBot
                </span>
              </p>

              <p className="text-slate-500">
                {t.chat.useLinkCommand}
              </p>

              <button
                className="mt-2 flex items-center gap-1.5 rounded-lg bg-indigo-500/20 px-3 py-1.5 text-xs font-medium text-indigo-300 ring-1 ring-indigo-500/30 transition hover:bg-indigo-500 hover:text-white"
                onClick={copyTelegramToken}
              >
                {telegramCopied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}

                {telegramCopied
                  ? t.chat.copied
                  : t.chat.copyToken}
              </button>
            </div>
          ) : (
            <button
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500/15 py-2 text-xs font-semibold text-emerald-400 ring-1 ring-emerald-500/30 transition hover:bg-emerald-500 hover:text-white"
              onClick={async () => {
                try {
                  const data = await apiFetch<{
                    token: string;
                  }>("/telegram/link-token", {
                    method: "POST",
                  });

                  setTelegramToken(data.token);
                } catch {
                  showToast(t.chat.failedLinkToken);
                }
              }}
            >
              <MessageSquare className="h-4 w-4" />

              {t.chat.linkTelegram}
            </button>
          )}
        </div>

        {/* Create channel */}
        <div className="border-t border-slate-800/70 p-3">
          <div className="flex gap-2">
            <input
              className="min-w-0 flex-1 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
              placeholder={t.chat.channelName}
              value={channelInput}
              onChange={(e) =>
                setChannelInput(e.target.value)
              }
              onKeyDown={(e) =>
                e.key === "Enter" && createChannel()
              }
            />

            <button
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-600/25 transition hover:brightness-110 active:scale-95"
              onClick={createChannel}
              aria-label={t.chat.createChannel}
              title={t.chat.createChannel}
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <input
            className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30"
            placeholder={t.chat.descriptionOptional}
            value={channelDesc}
            onChange={(e) =>
              setChannelDesc(e.target.value)
            }
          />
        </div>
      </aside>

      {/* Main panel */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200/80 bg-white/90 px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-200 text-zinc-600 transition hover:bg-zinc-50 lg:hidden"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open channels"
            >
              <Menu className="h-4.5 w-4.5" />
            </button>

            {activeChannel ? (
              <>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-md shadow-indigo-500/25">
                  <Hash className="h-4 w-4 text-white" />
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-[15px] font-semibold text-zinc-900">
                    {activeChannel.name}
                  </h2>

                  {activeChannel.description && (
                    <p className="truncate text-xs text-zinc-500">
                      {activeChannel.description}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <h2 className="text-[15px] font-semibold text-zinc-900">
                {t.chat.channels}
              </h2>
            )}
          </div>

          {activeChannel && (
            <div className="flex shrink-0 items-center gap-3">
              <span className="hidden items-center gap-1.5 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 sm:flex">
                <Users className="h-3.5 w-3.5" />

                {activeChannel.members.length}{" "}
                {t.chat.members}
              </span>

              {isMember(activeChannel) && (
                <button
                  className="flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500"
                  onClick={() =>
                    leaveChannel(activeChannel.id)
                  }
                >
                  <LogOut className="h-3.5 w-3.5" />

                  <span className="hidden sm:inline">
                    {t.chat.leave}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
          {!activeChannel ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-500/30">
                <Sparkles className="h-7 w-7 text-white" />
              </div>

              <h3 className="mt-5 text-lg font-semibold text-zinc-800">
                {t.chat.selectChannel}
              </h3>

              <p className="mt-1 max-w-xs text-sm text-zinc-500">
                {t.chat.selectChannelHint}
              </p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-100 ring-1 ring-zinc-200">
                <MessageSquare className="h-6 w-6 text-zinc-400" />
              </div>

              <h3 className="mt-4 text-sm font-semibold text-zinc-700">
                # {activeChannel.name}
              </h3>

              <p className="mt-1 text-sm text-zinc-500">
                {t.chat.noMessages}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                const own = msg.user.id === user?.id;

                return own ? (
                  <div
                    key={msg.id}
                    className="flex justify-end"
                  >
                    <div className="max-w-[78%]">
                      <div className="flex items-baseline justify-end gap-2 pe-1">
                        <span className="text-[11px] text-zinc-400">
                          {new Date(
                            msg.createdAt
                          ).toLocaleTimeString(lang, {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <div className="mt-1 rounded-2xl rounded-tr-md bg-gradient-to-br from-indigo-500 to-violet-600 px-4 py-2.5 text-sm leading-relaxed text-white shadow-md shadow-indigo-500/20">
                        {msg.content}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    key={msg.id}
                    className="flex items-start gap-2.5"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-semibold text-white ${initialsColor(
                        msg.user
                      )}`}
                    >
                      {initialsOf(msg.user)}
                    </div>

                    <div className="min-w-0 max-w-[78%]">
                      <div className="flex items-baseline gap-2 ps-1">
                        <span className="truncate text-sm font-semibold text-zinc-800">
                          {msg.user.name ||
                            msg.user.email}
                        </span>

                        <span className="shrink-0 text-[11px] text-zinc-400">
                          {new Date(
                            msg.createdAt
                          ).toLocaleTimeString(lang, {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      <div className="mt-1 rounded-2xl rounded-tl-md bg-white px-4 py-2.5 text-sm leading-relaxed text-zinc-700 shadow-sm ring-1 ring-zinc-100">
                        {msg.content}
                      </div>
                    </div>
                  </div>
                );
              })}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input */}
        {activeChannel && isMember(activeChannel) && (
          <div className="border-t border-zinc-200/80 bg-white px-4 py-4 sm:px-6">
            <div className="flex items-end gap-2">
              <input
                className="flex-1 rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-800 placeholder:text-zinc-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                placeholder={t.chat.messagePlaceholder.replace(
                  "{channel}",
                  activeChannel.name
                )}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) =>
                  e.key === "Enter" && sendMessage()
                }
              />

              <button
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/25 transition hover:brightness-110 active:scale-95"
                onClick={sendMessage}
                aria-label={t.chat.send}
                title={t.chat.send}
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}


"use client";

import { useEffect, useState, useRef } from "react";
import { io, Socket } from "socket.io-client";
import { useToast } from "@/app/components/toast";
import { useLocale } from "@/lib/i18n/locale-provider";
import {
  apiFetch,
  getAccessToken,
  setAccessToken,
  refreshAccessToken,
  decodeToken,
} from "@/lib/api";

const WS = "http://localhost:5002";

type User = { id: number; email: string; name: string | null };
type Channel = {
  id: number;
  name: string;
  description: string | null;
  members: { user: User }[];
  _count: { messages: number };
};
type Message = { id: number; content: string; user: User; createdAt: string };

export default function ChatClient() {
  const { lang, t } = useLocale();
  const [token, setToken] = useState<string | null>(() => getAccessToken());
  const [channels, setChannels] = useState<Channel[]>([]);
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [input, setInput] = useState("");
  const [channelInput, setChannelInput] = useState("");
  const [channelDesc, setChannelDesc] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSignup, setIsSignup] = useState(false);
  const [telegramToken, setTelegramToken] = useState<string | null>(null);
  const [telegramCopied, setTelegramCopied] = useState(false);
  const { showToast } = useToast();

  const user = token
    ? (() => {
        const payload = decodeToken(token);
        return payload ? { id: payload.sub, email: payload.email } : null;
      })()
    : null;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get("accessToken");

    if (accessToken) {
      setAccessToken(accessToken);
      setToken(accessToken);
      window.history.replaceState({}, "", `/${lang}/chat`);
    }
  }, [lang]);

  useEffect(() => {
    if (token) return;
    refreshAccessToken().then((newToken) => {
      if (newToken) setToken(newToken);
    });
  }, [token]);

  useEffect(() => {
    if (!token || !user) return;

    const s = io(WS, { auth: { token } });
    setSocket(s);

    s.on(
      "connected",
      (data: { userId: number; userName: string; channels: number[] }) => {
        console.log("Connected as", data.userName);
      },
    );

    s.on("new-message", (msg: Message) => {
      setMessages((prev) => [...prev, msg]);
    });

    s.on("error", (err: string) => {
      if (typeof err === "string" && /token|authenticated|auth/i.test(err)) {
        refreshAccessToken().then((newToken) => {
          if (newToken) setToken(newToken);
        });
      } else {
        showToast(err);
      }
    });

    return () => {
      s.disconnect();
    };
  }, [token, user]);

  const fetchChannels = async () => {
    try {
      setChannels(await apiFetch<Channel[]>("/channels"));
    } catch (err) {
      showToast(err instanceof Error ? err.message : t.chat.failedLoadChannels);
    }
  };

  useEffect(() => {
    if (token) fetchChannels();
  }, [token]);

  const selectChannel = async (ch: Channel) => {
    setActiveChannel(ch);
    try {
      setMessages(
        await apiFetch<Message[]>(`/channels/${ch.id}/messages`),
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t.chat.failedLoadMessages,
      );
    }

    socket?.emit("join-channel", { channelId: ch.id });
  };

  const handleAuth = async () => {
    const url = isSignup ? "/auth/signup" : "/auth/login";
    const body = isSignup ? { email, password, name } : { email, password };

    try {
      const data = await apiFetch<{ accessToken: string }>(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (isSignup) {
        setIsSignup(false);
        showToast(t.chat.accountCreated, "success");
        return;
      }

      setAccessToken(data.accessToken);
      setToken(data.accessToken);
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : t.chat.authFailed,
      );
    }
  };

  const createChannel = async () => {
    if (!channelInput.trim()) return;
    try {
      await apiFetch("/channels", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
      showToast(err instanceof Error ? err.message : t.chat.failedCreateChannel);
    }
  };

  const joinChannel = async (channelId: number) => {
    try {
      await apiFetch(`/channels/${channelId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user!.id }),
      });
      fetchChannels();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t.chat.failedJoinChannel);
    }
  };

  const leaveChannel = async (channelId: number) => {
    try {
      await apiFetch(`/channels/${channelId}/leave`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user!.id }),
      });
      socket?.emit("leave-channel", { channelId });
      if (activeChannel?.id === channelId) {
        setActiveChannel(null);
        setMessages([]);
      }
      fetchChannels();
    } catch (err) {
      showToast(err instanceof Error ? err.message : t.chat.failedLeaveChannel);
    }
  };

  const sendMessage = () => {
    if (!input.trim() || !activeChannel) return;
    socket?.emit("send-message", {
      channelId: activeChannel.id,
      content: input,
    });
    setInput("");
  };

  const isMember = (ch: Channel) =>
    ch.members.some((m) => m.user.id === user?.id);

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-lg">
          <h1 className="mb-6 text-2xl font-bold text-zinc-800">{t.chat.loginTitle}</h1>
          <input
            className="mb-3 w-full rounded-lg border border-zinc-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder={t.chat.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className="mb-3 w-full rounded-lg border border-zinc-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
            type="password"
            placeholder={t.chat.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {isSignup && (
            <input
              className="mb-3 w-full rounded-lg border border-zinc-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              placeholder={t.chat.nameOptional}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          )}
          <button
            className="w-full rounded-lg bg-blue-600 py-2 text-sm font-medium text-white hover:bg-blue-700"
            onClick={handleAuth}
          >
            {isSignup ? t.chat.signUp : t.chat.logIn}
          </button>
          <div className="relative my-4">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-zinc-200" />
            </div>
            <div className="relative flex justify-center text-xs text-zinc-400">
              <span className="bg-white px-2">{t.chat.or}</span>
            </div>
          </div>
          <a
            href="http://localhost:3000/auth/google"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-300 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            {t.chat.signInWithGoogle}
          </a>
          <p className="mt-4 text-center text-xs text-zinc-500">
            {isSignup ? t.chat.alreadyHaveAccount : t.chat.noAccount}{" "}
            <button
              className="text-blue-600 hover:underline"
              onClick={() => setIsSignup(!isSignup)}
            >
              {isSignup ? t.chat.logInAction : t.chat.signUpAction}
            </button>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-zinc-50">
      <div className="flex w-80 flex-col border-r border-zinc-200 bg-white">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
          <h2 className="text-sm font-semibold text-zinc-700">{t.chat.channels}</h2>
          <span className="text-xs text-zinc-400">{user?.email}</span>
        </div>

        <div className="border-b border-zinc-200 px-4 py-2">
          {telegramToken ? (
            <div className="text-xs">
              <p className="mb-1 font-medium text-zinc-600">
                {t.chat.telegramLinkToken}
              </p>
              <code className="block break-all rounded bg-zinc-100 px-2 py-1 text-zinc-800">
                {telegramToken}
              </code>
              <p className="mt-1 text-zinc-500">
                {t.chat.sendTokenToBot}{" "}
                <span className="font-medium">@DevCommunityBot</span>
              </p>
              <p className="text-zinc-400">
                {t.chat.useLinkCommand}
              </p>
              <button
                className="mt-2 rounded bg-blue-600 px-3 py-1 text-xs text-white hover:bg-blue-700"
                onClick={() => {
                  navigator.clipboard.writeText(telegramToken);
                  setTelegramCopied(true);
                  setTimeout(() => setTelegramCopied(false), 2000);
                }}
              >
                {telegramCopied ? t.chat.copied : t.chat.copyToken}
              </button>
            </div>
          ) : (
            <button
              className="w-full rounded bg-green-600 py-1.5 text-xs font-medium text-white hover:bg-green-700"
              onClick={async () => {
                try {
                  const data = await apiFetch<{ token: string }>(
                    "/telegram/link-token",
                    { method: "POST" },
                  );
                  setTelegramToken(data.token);
                } catch {
                  showToast(t.chat.failedLinkToken);
                }
              }}
            >
              {t.chat.linkTelegram}
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          {channels.map((ch) => (
            <div
              key={ch.id}
              className={`mb-2 cursor-pointer rounded-lg p-3 transition-colors ${
                activeChannel?.id === ch.id
                  ? "bg-blue-50 ring-1 ring-blue-200"
                  : "hover:bg-zinc-50"
              }`}
              onClick={() => selectChannel(ch)}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-zinc-800">
                  # {ch.name}
                </h3>
                <span className="text-xs text-zinc-400">
                  {ch._count.messages}
                </span>
              </div>
              {ch.description && (
                <p className="mt-1 truncate text-xs text-zinc-500">
                  {ch.description}
                </p>
              )}
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-zinc-400">
                  {ch.members.length} {t.chat.members}
                </span>
                {isMember(ch) ? (
                  <button
                    className="rounded px-2 py-0.5 text-xs text-red-500 hover:bg-red-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      leaveChannel(ch.id);
                    }}
                  >
                    {t.chat.leave}
                  </button>
                ) : (
                  <button
                    className="rounded px-2 py-0.5 text-xs text-blue-500 hover:bg-blue-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      joinChannel(ch.id);
                    }}
                  >
                    {t.chat.join}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-zinc-200 p-3">
          <input
            className="mb-2 w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder={t.chat.channelName}
            value={channelInput}
            onChange={(e) => setChannelInput(e.target.value)}
          />
          <input
            className="mb-2 w-full rounded-lg border border-zinc-200 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-400"
            placeholder={t.chat.descriptionOptional}
            value={channelDesc}
            onChange={(e) => setChannelDesc(e.target.value)}
          />
          <button
            className="w-full rounded-lg bg-blue-600 py-2 text-xs font-medium text-white hover:bg-blue-700"
            onClick={createChannel}
          >
            {t.chat.createChannel}
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col">
        {activeChannel ? (
          <>
            <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-3">
              <div>
                <h2 className="text-sm font-semibold text-zinc-800">
                  # {activeChannel.name}
                </h2>
                {activeChannel.description && (
                  <p className="text-xs text-zinc-500">
                    {activeChannel.description}
                  </p>
                )}
              </div>
              <span className="text-xs text-zinc-400">
                {activeChannel.members.length} {t.chat.members}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {messages.map((msg) => (
                <div key={msg.id} className="mb-4">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-medium text-zinc-800">
                      {msg.user.name || msg.user.email}
                    </span>
                    <span className="text-xs text-zinc-400">
                      {new Date(msg.createdAt).toLocaleTimeString(lang)}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-zinc-600">{msg.content}</p>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            <div className="border-t border-zinc-200 bg-white px-6 py-3">
              <div className="flex gap-2">
                <input
                  className="flex-1 rounded-lg border border-zinc-200 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  placeholder={t.chat.messagePlaceholder.replace(
                    "{channel}",
                    activeChannel.name,
                  )}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                />
                <button
                  className="rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700"
                  onClick={sendMessage}
                >
                  {t.chat.send}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-sm text-zinc-400">
            {t.chat.selectChannel}
          </div>
        )}
      </div>
    </div>
  );
}

import {
  Hash,
  Users,
  Send,
  Menu,
  LogOut,
} from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionaries";

import { ChatEmptyState } from "./ChatEmptyState";
import { MessageBubble } from "./MessageBubble";

import type { Channel, Message } from "../types/chat.types";

type ChatMainProps = {
  activeChannel: Channel | null;
  messages: Message[];
  input: string;
  setInput: (v: string) => void;
  sendMessage: () => void;
  isMember: (ch: Channel) => boolean;
  leaveChannel: (channelId: number) => void;
  setSidebarOpen: (v: boolean) => void;
  messagesEndRef: React.RefObject<HTMLDivElement | null>;
  currentUser: { id: number } | undefined;
  lang: string;
  t: Dictionary;
};

export function ChatMain({
  activeChannel,
  messages,
  input,
  setInput,
  sendMessage,
  isMember,
  leaveChannel,
  setSidebarOpen,
  messagesEndRef,
  currentUser,
  lang,
  t,
}: ChatMainProps) {
  return (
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
        {!activeChannel || messages.length === 0 ? (
          <ChatEmptyState
            activeChannel={activeChannel}
            t={t}
          />
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <MessageBubble
                key={msg.id}
                msg={msg}
                currentUserId={currentUser?.id}
                lang={lang}
              />
            ))}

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
                activeChannel.name,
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
  );
}

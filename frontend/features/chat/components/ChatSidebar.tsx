import {
  Hash,
  Users,
  Search,
  UserRound,
  Compass,
  MessageSquare,
  Copy,
  Check,
  Loader2,
  Menu,
  Plus,
  LogOut,
} from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionaries";

import type { Channel } from "../types/chat.types";

type ChatSidebarProps = {
  currentUser: { id: number; email: string } | null;
  channels: Channel[];
  loadingChannels: boolean;
  search: string;
  setSearch: (v: string) => void;
  filteredMy: Channel[];
  filteredDiscover: Channel[];
  discoverChannels: Channel[];
  activeChannel: Channel | null;
  myChannels: Channel[];
  selectChannel: (ch: Channel) => void;
  joinChannel: (channelId: number) => void;
  leaveChannel: (channelId: number) => void;
  channelInput: string;
  setChannelInput: (v: string) => void;
  channelDesc: string;
  setChannelDesc: (v: string) => void;
  createChannel: () => void;
  telegramToken: string | null;
  telegramCopied: boolean;
  generateTelegramToken: () => void;
  copyTelegramToken: () => void;
  sidebarOpen: boolean;
  setSidebarOpen: (v: boolean) => void;
  rtl: boolean;
  t: Dictionary;
};

export function ChatSidebar({
  currentUser,
  loadingChannels,
  search,
  setSearch,
  filteredMy,
  filteredDiscover,
  discoverChannels,
  activeChannel,
  myChannels,
  selectChannel,
  joinChannel,
  leaveChannel,
  channelInput,
  setChannelInput,
  channelDesc,
  setChannelDesc,
  createChannel,
  telegramToken,
  telegramCopied,
  generateTelegramToken,
  copyTelegramToken,
  sidebarOpen,
  setSidebarOpen,
  rtl,
  t,
}: ChatSidebarProps) {
  const drawerHidden = rtl
    ? "translate-x-full"
    : "-translate-x-full";

  return (
    <>
      {sidebarOpen && (
        <div
          className="absolute inset-0 z-20 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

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

              {currentUser?.email}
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
                  const active = activeChannel?.id === ch.id;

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
              onClick={generateTelegramToken}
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
            onChange={(e) => setChannelDesc(e.target.value)}
          />
        </div>
      </aside>
    </>
  );
}

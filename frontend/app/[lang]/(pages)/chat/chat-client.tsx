"use client";

import Link from "next/link";
import {
  Sparkles,
  LogOut,
  Loader2,
} from "lucide-react";

import { useChat } from "@/features/chat/hooks/useChat";
import { ChatSidebar } from "@/features/chat/components/ChatSidebar";
import { ChatMain } from "@/features/chat/components/ChatMain";

export default function ChatClient() {
  const {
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
  } = useChat();

  if (authLoading) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center bg-slate-950">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
      </div>
    );
  }

  if (!currentUser) {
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

  return (
    <div className="relative flex h-[calc(100vh-4rem)] overflow-hidden bg-zinc-100">
      <ChatSidebar
        currentUser={currentUser}
        channels={channels}
        loadingChannels={loadingChannels}
        search={search}
        setSearch={setSearch}
        filteredMy={filteredMy}
        filteredDiscover={filteredDiscover}
        discoverChannels={discoverChannels}
        activeChannel={activeChannel}
        myChannels={myChannels}
        selectChannel={selectChannel}
        joinChannel={joinChannel}
        leaveChannel={leaveChannel}
        channelInput={channelInput}
        setChannelInput={setChannelInput}
        channelDesc={channelDesc}
        setChannelDesc={setChannelDesc}
        createChannel={createChannel}
        telegramToken={telegramToken}
        telegramCopied={telegramCopied}
        generateTelegramToken={generateTelegramToken}
        copyTelegramToken={copyTelegramToken}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        rtl={rtl}
        t={t}
      />

      <ChatMain
        activeChannel={activeChannel}
        messages={messages}
        input={input}
        setInput={setInput}
        sendMessage={sendMessage}
        isMember={isMember}
        leaveChannel={leaveChannel}
        setSidebarOpen={setSidebarOpen}
        messagesEndRef={messagesEndRef}
        currentUser={currentUser}
        lang={lang}
        t={t}
      />
    </div>
  );
}

import { Sparkles } from "lucide-react";

import type { Dictionary } from "@/lib/i18n/dictionaries";

import type { Channel } from "../types/chat.types";

type ChatEmptyStateProps = {
  activeChannel: Channel | null;
  t: Dictionary;
};

export function ChatEmptyState({
  activeChannel,
  t,
}: ChatEmptyStateProps) {
  if (!activeChannel) {
    return (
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
    );
  }

  return (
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
  );
}

function MessageSquare(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

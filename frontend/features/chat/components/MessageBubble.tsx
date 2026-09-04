import { initialsOf, initialsColor } from "../utils/chat.utils";

import type { ChatUser, Message } from "../types/chat.types";

type MessageBubbleProps = {
  msg: Message;
  currentUserId: number | undefined;
  lang: string;
};

export function MessageBubble({
  msg,
  currentUserId,
  lang,
}: MessageBubbleProps) {
  const own = msg.user.id === currentUserId;

  return own ? (
    <div className="flex justify-end">
      <div className="max-w-[78%]">
        <div className="flex items-baseline justify-end gap-2 pe-1">
          <span className="text-[11px] text-zinc-400">
            {new Date(msg.createdAt).toLocaleTimeString(
              lang,
              {
                hour: "2-digit",
                minute: "2-digit",
              },
            )}
          </span>
        </div>

        <div className="mt-1 rounded-2xl rounded-tr-md bg-gradient-to-br from-indigo-500 to-violet-600 px-4 py-2.5 text-sm leading-relaxed text-white shadow-md shadow-indigo-500/20">
          {msg.content}
        </div>
      </div>
    </div>
  ) : (
    <div className="flex items-start gap-2.5">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br text-[11px] font-semibold text-white ${initialsColor(
          msg.user,
        )}`}
      >
        {initialsOf(msg.user)}
      </div>

      <div className="min-w-0 max-w-[78%]">
        <div className="flex items-baseline gap-2 ps-1">
          <span className="truncate text-sm font-semibold text-zinc-800">
            {msg.user.name || msg.user.email}
          </span>

          <span className="shrink-0 text-[11px] text-zinc-400">
            {new Date(msg.createdAt).toLocaleTimeString(
              lang,
              {
                hour: "2-digit",
                minute: "2-digit",
              },
            )}
          </span>
        </div>

        <div className="mt-1 rounded-2xl rounded-tl-md bg-white px-4 py-2.5 text-sm leading-relaxed text-zinc-700 shadow-sm ring-1 ring-zinc-100">
          {msg.content}
        </div>
      </div>
    </div>
  );
}

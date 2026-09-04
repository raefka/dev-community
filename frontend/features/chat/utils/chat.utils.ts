import type { ChatUser } from "../types/chat.types";

const palette = [
  "from-indigo-500 to-violet-500",
  "from-emerald-500 to-teal-500",
  "from-rose-500 to-pink-500",
  "from-amber-500 to-orange-500",
  "from-sky-500 to-cyan-500",
  "from-fuchsia-500 to-purple-500",
];

export function initialsOf(u: ChatUser): string {
  if (u.name) {
    return u.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("");
  }

  return u.email.slice(0, 2).toUpperCase();
}

export function initialsColor(u: ChatUser): string {
  const idx = Math.abs(u.id) % palette.length;

  return palette[idx];
}

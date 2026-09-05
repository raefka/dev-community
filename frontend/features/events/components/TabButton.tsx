import type { ReactNode } from "react";

type TabButtonProps = {
  active: boolean;
  onClick: () => void;
  count?: number;
  children: ReactNode;
};

export function TabButton({
  active,
  onClick,
  count,
  children,
}: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 border-b-2 pb-3 text-sm font-medium transition ${
        active
          ? "border-indigo-600 text-zinc-900"
          : "border-transparent text-zinc-500 hover:text-zinc-700"
      }`}
    >
      {children}
      {typeof count === "number" && (
        <span
          className={`text-xs ${
            active ? "text-indigo-600" : "text-zinc-400"
          }`}
        >
          {count}
        </span>
      )}
    </button>
  );
}

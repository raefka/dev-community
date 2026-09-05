import type { ReactNode } from "react";

type DetailRowProps = {
  icon: ReactNode;
  label: string;
  sublabel: string;
};

export function DetailRow({
  icon,
  label,
  sublabel,
}: DetailRowProps) {
  return (
    <li className="flex items-start gap-3">
      <span className="mt-0.5 text-indigo-500">
        {icon}
      </span>
      <div>
        <p className="text-sm font-medium text-zinc-800">
          {label}
        </p>
        {sublabel && (
          <p className="text-xs text-zinc-500">
            {sublabel}
          </p>
        )}
      </div>
    </li>
  );
}

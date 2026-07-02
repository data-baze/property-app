import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  onClick?: () => void;
  selected?: boolean;
  className?: string;
}

export function Card({
  children,
  onClick,
  selected = false,
  className = "",
}: CardProps) {
  const interactive = !!onClick;

  return (
    <div
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      onClick={onClick}
      onKeyDown={(e) => {
        if (interactive && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onClick?.();
        }
      }}
      className={`rounded-lg border p-4 transition-colors ${
        selected
          ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500"
          : "border-gray-200 bg-white"
      } ${interactive ? "cursor-pointer hover:border-emerald-300 hover:shadow-sm" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

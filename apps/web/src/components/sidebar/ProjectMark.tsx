import { cn } from "~/lib/utils";

export function ProjectMark({ className, color }: { className?: string; color?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 20 20"
      className={cn("size-4 shrink-0", className)}
      style={{ color }}
      fill="currentColor"
    >
      <path d="M10 1 19 6 10 11 1 6Z" />
      <path d="m1 8 8 4.5V19l-8-4.5Z" opacity=".48" />
      <path d="m11 12.5 8-4.5v3l-8 4.5Zm0 5 8-4.5v1.5L11 19Z" opacity=".8" />
    </svg>
  );
}

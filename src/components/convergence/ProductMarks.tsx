import { cn } from "@/lib/utils";

type MarkProps = { className?: string };

export function PortalMark({ className = "size-8 text-ink" }: MarkProps) {
  return (
    <svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" className={cn("shrink-0", className)}>
      <path d="M24 24h208v30H24Z M24 60h36v14H24Z M196 60h36v14h-36Z M28 80h30v124H28Z M198 80h30v124h-30Z M24 210h36v18H24Z M196 210h36v18h-36Z M64 228V124a64 64 0 0 1 128 0v104h-26V124a38 38 0 0 0-76 0v104Z" />
    </svg>
  );
}

export function EpicenterMark({ className = "size-8 text-ink" }: MarkProps) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn("shrink-0", className)}>
      <g fill="none" stroke="currentColor" strokeWidth="2.6">
        <circle cx="16" cy="16" r="10.5" />
        <circle cx="16" cy="16" r="5.75" />
      </g>
      <circle cx="16" cy="16" r="2.5" fill="#ff5b3a" />
    </svg>
  );
}

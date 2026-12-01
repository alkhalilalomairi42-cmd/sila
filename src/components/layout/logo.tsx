import { ar } from "@/i18n/ar";
import { cn } from "@/lib/utils/cn";

export const Logo = ({ className }: { className?: string }) => (
  <span className={cn("inline-flex items-center gap-2 text-lg font-bold text-primary", className)}>
    <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className="size-7">
      <circle cx="14" cy="14" r="12.5" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M9 18.5V10l5 4.2 5-4.2v8.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
    {ar.app.name}
  </span>
);

import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

export const Card = ({ className, ...props }: ComponentProps<"section">) => (
  <section
    className={cn(
      "rounded-2xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(20,30,60,0.04)]",
      className,
    )}
    {...props}
  />
);

import { ProgressBar } from "@/components/ui/progress-bar";
import { ar } from "@/i18n/ar";
import type { TaskSummary } from "../summary";

/** How much of a day's plan is done, as a count and a bar. */
export const DayProgress = ({ summary }: { summary: TaskSummary }) => (
  <div className="grid gap-2">
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{ar.tasks.progress}</span>
      <span className="font-semibold tabular-nums" dir="ltr">
        {ar.tasks.progressValue(summary.done, summary.total)}
      </span>
    </div>
    <ProgressBar percent={summary.percent} label={ar.tasks.progress} />
  </div>
);

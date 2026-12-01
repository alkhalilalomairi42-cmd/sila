import { ar } from "@/i18n/ar";
import { cn } from "@/lib/utils/cn";
import type { Pair, WeeklyRow } from "../queries";

const t = ar.wellbeing.report;

const Delta = ({ pair }: { pair: Pair }) => {
  const diff = pair.current - pair.previous;
  if (diff === 0) return <span className="text-xs text-muted-foreground">{t.same}</span>;
  const better = diff > 0;
  return (
    <span className={cn("text-xs font-medium", better ? "text-success" : "text-danger")}>
      {better ? t.up(diff) : t.down(Math.abs(diff))}
    </span>
  );
};

const Metric = ({ label, pair }: { label: string; pair: Pair }) => (
  <div className="flex items-center justify-between gap-3 py-1.5">
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="flex items-center gap-2">
      <Delta pair={pair} />
      <span className="min-w-6 text-left text-base font-bold tabular-nums">{pair.current}</span>
    </span>
  </div>
);

/** This week's figures for one teen, each against last week. */
export const WeeklyMetrics = ({ row }: { row: WeeklyRow }) => (
  <div className="divide-y divide-border">
    <Metric label={t.metrics.points} pair={row.points} />
    <Metric label={t.metrics.correct} pair={row.correct} />
    <Metric label={t.metrics.tasks} pair={row.tasks} />
    <Metric label={t.metrics.challenges} pair={row.challenges} />
  </div>
);

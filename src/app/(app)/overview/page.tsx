import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getFamilyMembers } from "@/features/family/queries";
import { FamilyActivityCard } from "@/features/activities/components/family-activity-card";
import { getDailyFamilyActivity } from "@/features/activities/queries";
import { getSubmissionCounts } from "@/features/challenges/queries";
import { getPracticeResultsForDay } from "@/features/learn/queries";
import { getPointsTotals } from "@/features/points/queries";
import { DayProgress } from "@/features/tasks/components/day-progress";
import { TaskRow } from "@/features/tasks/components/task-row";
import { getTasksForDay } from "@/features/tasks/queries";
import { summarizeTasks } from "@/features/tasks/summary";
import { LimitForm } from "@/features/wellbeing/components/limit-form";
import { WeeklyMetrics } from "@/features/wellbeing/components/weekly-metrics";
import { getImpactSummary, getScreenLimits, getWeeklyReport } from "@/features/wellbeing/queries";
import { ar } from "@/i18n/ar";
import { requireParent } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { formatLongDate, todayInOman } from "@/lib/utils/date";

const t = ar.overview;
const tw = ar.wellbeing;
const DEFAULT_WEEKDAY = 120;
const DEFAULT_WEEKEND = 180;

export const metadata: Metadata = { title: ar.nav.overview };

/** A parent's read-only view of how each teen planned today. */
const OverviewPage = async () => {
  const parent = await requireParent();
  const today = todayInOman();
  const [
    members,
    tasks,
    practiceResults,
    pointsTotals,
    submissionCounts,
    weekly,
    limits,
    activity,
    impact,
  ] = await Promise.all([
    getFamilyMembers(parent),
    getTasksForDay(today),
    getPracticeResultsForDay(today),
    getPointsTotals(),
    getSubmissionCounts(),
    getWeeklyReport(),
    getScreenLimits(),
    getDailyFamilyActivity(),
    getImpactSummary(),
  ]);
  const teens = members.filter((member) => member.role === "teen");
  const weeklyByTeen = new Map(weekly.map((row) => [row.teenId, row]));
  const impactByTeen = new Map(impact.map((row) => [row.teenId, row]));

  return (
    <>
      <PageHeader
        title={t.greeting(parent.displayName)}
        subtitle={`${formatLongDate()} · ${t.subtitle}`}
      />

      {teens.length === 0 ? (
        <Card className="grid gap-3 text-center">
          <div>
            <h2 className="text-[15px] font-semibold">{t.noTeens.heading}</h2>
            <p className="text-sm text-muted-foreground">{t.noTeens.body}</p>
          </div>
          <Link href={ROUTES.family} className={buttonClasses("primary")}>
            {t.noTeens.action}
          </Link>
        </Card>
      ) : null}

      {teens.length > 0 ? (
        <Card className="grid gap-3">
          <div>
            <h2 className="text-[15px] font-semibold">{tw.report.title}</h2>
            <p className="text-[13px] text-muted-foreground">{tw.report.friday}</p>
          </div>
          {teens.map((teen) => {
            const row = weeklyByTeen.get(teen.id);
            return (
              <div key={teen.id} className="rounded-lg border border-border p-3">
                <p className="mb-1 text-sm font-semibold">{teen.displayName}</p>
                {row ? (
                  <WeeklyMetrics row={row} />
                ) : (
                  <p className="text-sm text-muted-foreground">{tw.report.empty}</p>
                )}
              </div>
            );
          })}
        </Card>
      ) : null}

      {teens.length > 0 ? (
        <Card className="grid gap-3">
          <div>
            <h2 className="text-[15px] font-semibold">{tw.impact.title}</h2>
            <p className="text-[13px] text-muted-foreground">{tw.impact.subtitle}</p>
          </div>
          {teens.map((teen) => {
            const row = impactByTeen.get(teen.id);
            return (
              <div key={teen.id} className="rounded-lg border border-border p-3">
                <p className="mb-2 text-sm font-semibold">{teen.displayName}</p>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div>
                    <p className="text-lg font-bold tabular-nums text-primary">
                      {row?.totalPoints ?? 0}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{tw.impact.points}</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold tabular-nums text-accent">
                      {row?.totalLessons ?? 0}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{tw.impact.lessons}</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold tabular-nums">{row?.totalTasks ?? 0}</p>
                    <p className="text-[11px] text-muted-foreground">{tw.impact.tasks}</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold tabular-nums">{row?.totalChallenges ?? 0}</p>
                    <p className="text-[11px] text-muted-foreground">{tw.impact.challenges}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </Card>
      ) : null}

      {activity ? <FamilyActivityCard activity={activity} /> : null}

      {teens.map((teen) => {
        const teenTasks = tasks.filter((task) => task.teenId === teen.id);
        const practice = practiceResults.get(teen.id);
        const limit = limits.get(teen.id);
        return (
          <Card key={teen.id} className="grid gap-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-[15px] font-semibold">{teen.displayName}</h2>
              <span className="rounded-full bg-primary-soft px-2.5 py-0.5 text-xs font-medium text-primary">
                {t.points(pointsTotals.get(teen.id) ?? 0)}
              </span>
            </div>
            <p className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t.practice.label}</span>
              <span className="font-medium">
                {practice
                  ? t.practice.result(practice.correct, practice.answered)
                  : t.practice.notStarted}
              </span>
            </p>
            <p className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t.challenges.label}</span>
              <span className="font-medium">
                {submissionCounts.get(teen.id)
                  ? t.challenges.count(submissionCounts.get(teen.id) ?? 0)
                  : t.challenges.none}
              </span>
            </p>
            {teenTasks.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t.noTasks}</p>
            ) : (
              <>
                <DayProgress summary={summarizeTasks(teenTasks)} />
                <ul className="divide-y divide-border">
                  {teenTasks.map((task) => (
                    <TaskRow key={task.id} task={task} />
                  ))}
                </ul>
              </>
            )}
            <details className="text-sm">
              <summary className="cursor-pointer py-1 text-muted-foreground">
                {tw.limit.title}
              </summary>
              <div className="mt-2 grid gap-2">
                <p className="text-[13px] text-muted-foreground">{tw.limit.note}</p>
                <LimitForm
                  teenId={teen.id}
                  weekdayMinutes={limit?.weekdayMinutes ?? DEFAULT_WEEKDAY}
                  weekendMinutes={limit?.weekendMinutes ?? DEFAULT_WEEKEND}
                />
              </div>
            </details>
          </Card>
        );
      })}
    </>
  );
};

export default OverviewPage;

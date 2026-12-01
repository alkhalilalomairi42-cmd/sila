import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { Card } from "@/components/ui/card";
import { AddTaskForm } from "@/features/tasks/components/add-task-form";
import { DayProgress } from "@/features/tasks/components/day-progress";
import { TaskActions } from "@/features/tasks/components/task-actions";
import { TaskRow } from "@/features/tasks/components/task-row";
import { FamilyActivityCard } from "@/features/activities/components/family-activity-card";
import { getDailyFamilyActivity } from "@/features/activities/queries";
import { getTasksForDay } from "@/features/tasks/queries";
import { summarizeTasks } from "@/features/tasks/summary";
import { WeeklyMetrics } from "@/features/wellbeing/components/weekly-metrics";
import { getScreenLimits, getWeeklyReport } from "@/features/wellbeing/queries";
import { ar } from "@/i18n/ar";
import { requireTeen } from "@/lib/dal/session";
import { formatLongDate, todayInOman } from "@/lib/utils/date";

const t = ar.tasks;
const tw = ar.wellbeing;

export const metadata: Metadata = { title: t.title };

const TasksPage = async () => {
  const teen = await requireTeen();
  const [tasks, weekly, limits, activity] = await Promise.all([
    getTasksForDay(todayInOman(), teen.id),
    getWeeklyReport(),
    getScreenLimits(),
    getDailyFamilyActivity(),
  ]);
  const myWeek = weekly.find((row) => row.teenId === teen.id);
  const myLimit = limits.get(teen.id);

  return (
    <>
      <PageHeader title={t.title} subtitle={`${formatLongDate()} · ${t.subtitle}`} />

      <Card>
        <DayProgress summary={summarizeTasks(tasks)} />
      </Card>

      <Card>
        {tasks.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">{t.empty}</p>
        ) : (
          <ul className="divide-y divide-border">
            {tasks.map((task) => (
              <TaskRow key={task.id} task={task} actions={<TaskActions task={task} />} />
            ))}
          </ul>
        )}
      </Card>
      <p className="text-[13px] text-muted-foreground">{t.note}</p>

      {myWeek ? (
        <Card className="grid gap-2">
          <h2 className="text-[15px] font-semibold">{tw.report.mineTitle}</h2>
          <WeeklyMetrics row={myWeek} />
        </Card>
      ) : null}

      <Card className="grid gap-1">
        <h2 className="text-[15px] font-semibold">{tw.limit.mineTitle}</h2>
        <p className="text-sm text-muted-foreground">
          {myLimit
            ? tw.limit.mineValue(myLimit.weekdayMinutes, myLimit.weekendMinutes)
            : tw.limit.mineUnset}
        </p>
      </Card>

      {activity ? <FamilyActivityCard activity={activity} /> : null}

      <Card className="grid gap-4">
        <h2 className="text-[15px] font-semibold">{t.form.heading}</h2>
        <AddTaskForm />
      </Card>
    </>
  );
};

export default TasksPage;

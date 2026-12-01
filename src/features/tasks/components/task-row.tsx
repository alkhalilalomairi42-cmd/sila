import type { ReactNode } from "react";
import { ar } from "@/i18n/ar";
import { cn } from "@/lib/utils/cn";
import { formatTime } from "@/lib/utils/date";
import { TASK_CATEGORIES } from "../categories";
import type { Task } from "../queries";

type TaskRowProps = {
  task: Task;
  /** Controls for the task's owner. Omitted in the read-only parent view. */
  actions?: ReactNode;
};

/** One task: its time, title, category and state. */
export const TaskRow = ({ task, actions }: TaskRowProps) => {
  const category = TASK_CATEGORIES[task.category];

  return (
    <li className="flex items-start gap-3 py-2.5">
      <span
        className={cn(
          "mt-0.5 grid size-10 shrink-0 place-items-center rounded-xl text-lg",
          task.isDone ? "bg-muted grayscale" : category.tileClass,
        )}
        aria-hidden="true"
      >
        {category.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "text-sm font-medium break-words",
            task.isDone && "text-muted-foreground line-through",
          )}
        >
          {task.title}
        </p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          <span>{category.label}</span>
          {task.isDone ? (
            <span className="rounded-full bg-success-soft px-2 py-0.5 font-medium text-success">
              {ar.tasks.done}
            </span>
          ) : null}
        </p>
        {actions ? <div className="mt-2 flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      <time className="shrink-0 pt-0.5 text-xs tabular-nums text-muted-foreground">
        {formatTime(task.scheduledTime)}
      </time>
    </li>
  );
};

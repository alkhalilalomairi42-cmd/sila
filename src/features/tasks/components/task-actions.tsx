import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { deleteTask, setTaskDone } from "../actions";
import type { Task } from "../queries";

const t = ar.tasks;

/** The owner's controls for one task: complete or reopen it, or delete it. */
export const TaskActions = ({ task }: { task: Task }) => (
  <>
    <form action={setTaskDone}>
      <input type="hidden" name="taskId" value={task.id} />
      <input type="hidden" name="done" value={String(!task.isDone)} />
      <SubmitButton size="sm">{task.isDone ? t.reopen : t.complete}</SubmitButton>
    </form>
    <form action={deleteTask}>
      <input type="hidden" name="taskId" value={task.id} />
      <SubmitButton size="sm" variant="danger" aria-label={t.removeLabel(task.title)}>
        {t.remove}
      </SubmitButton>
    </form>
  </>
);

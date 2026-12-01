"use server";

import { revalidatePath } from "next/cache";
import { ar } from "@/i18n/ar";
import type { ActionState } from "@/lib/action-state";
import { requireTeen } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { todayInOman } from "@/lib/utils/date";
import { textValue, toFieldErrors } from "@/lib/validation";
import { addTaskSchema, taskIdSchema, type AddTaskField } from "./schemas";

/*
 * Each action checks the caller's role first. Ownership of a task is then
 * enforced by row-level security: a statement that targets someone else's
 * task matches no rows.
 */

export const addTask = async (
  _previous: ActionState<AddTaskField>,
  formData: FormData,
): Promise<ActionState<AddTaskField>> => {
  await requireTeen();

  const values = {
    title: textValue(formData, "title"),
    category: textValue(formData, "category"),
    scheduledTime: textValue(formData, "scheduledTime"),
  };
  const parsed = addTaskSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").insert({
    title: parsed.data.title,
    category: parsed.data.category,
    scheduled_time: parsed.data.scheduledTime,
    task_date: todayInOman(),
  });

  if (error) {
    return { status: "error", message: ar.common.genericError, values };
  }

  revalidatePath(ROUTES.tasks);
  return { status: "success" };
};

const readTaskId = (formData: FormData): string =>
  taskIdSchema.parse(textValue(formData, "taskId"));

export const setTaskDone = async (formData: FormData): Promise<void> => {
  await requireTeen();

  const taskId = readTaskId(formData);
  const isDone = textValue(formData, "done") === "true";

  const supabase = await createClient();
  const { error } = await supabase
    .from("tasks")
    .update({ completed_at: isDone ? new Date().toISOString() : null })
    .eq("id", taskId);

  if (error) throw new Error(`Could not update the task: ${error.message}`);
  revalidatePath(ROUTES.tasks);
};

export const deleteTask = async (formData: FormData): Promise<void> => {
  await requireTeen();

  const taskId = readTaskId(formData);

  const supabase = await createClient();
  const { error } = await supabase.from("tasks").delete().eq("id", taskId);

  if (error) throw new Error(`Could not delete the task: ${error.message}`);
  revalidatePath(ROUTES.tasks);
};

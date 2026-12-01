import { z } from "zod";
import { ar } from "@/i18n/ar";
import { TASK_CATEGORY_KEYS } from "./categories";

const errors = ar.tasks.errors;

export const addTaskSchema = z.object({
  title: z.string().trim().min(1, errors.titleRequired).max(60, errors.titleTooLong),
  category: z.enum(TASK_CATEGORY_KEYS, errors.categoryInvalid),
  // The 24-hour HH:MM that <input type="time"> submits.
  scheduledTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, errors.timeInvalid),
});

export const taskIdSchema = z.uuid();

export type AddTaskField = keyof z.infer<typeof addTaskSchema>;

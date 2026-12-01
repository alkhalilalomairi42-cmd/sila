import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { TaskCategory } from "./categories";

export type Task = {
  id: string;
  teenId: string;
  title: string;
  category: TaskCategory;
  /** `HH:MM:SS`, Oman time. */
  scheduledTime: string;
  isDone: boolean;
};

/**
 * The tasks planned for one day, earliest first.
 *
 * Row-level security decides whose tasks come back: a teen gets their own,
 * a parent gets those of every teen in the family. Pass `teenId` to narrow
 * the result to one teen.
 */
export const getTasksForDay = async (date: string, teenId?: string): Promise<Task[]> => {
  const supabase = await createClient();
  let query = supabase
    .from("tasks")
    .select("id, teen_id, title, category, scheduled_time, completed_at")
    .eq("task_date", date)
    .order("scheduled_time")
    .order("created_at");

  if (teenId) query = query.eq("teen_id", teenId);

  const { data, error } = await query;
  if (error) throw new Error(`Could not load the tasks: ${error.message}`);

  return data.map((row) => ({
    id: row.id,
    teenId: row.teen_id,
    title: row.title,
    category: row.category,
    scheduledTime: row.scheduled_time,
    isDone: row.completed_at !== null,
  }));
};

import "server-only";

import { createClient } from "@/lib/supabase/server";

export type Pair = { current: number; previous: number };

export type WeeklyRow = {
  teenId: string;
  displayName: string;
  points: Pair;
  practice: Pair;
  correct: Pair;
  tasks: Pair;
  challenges: Pair;
};

/** The week's progress per visible teen, this week against last week. */
export const getWeeklyReport = async (): Promise<WeeklyRow[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("weekly_report");
  if (error) throw new Error(`Could not load the weekly report: ${error.message}`);

  return data.map((row) => ({
    teenId: row.teen_id,
    displayName: row.display_name,
    points: { current: row.this_points, previous: row.last_points },
    practice: { current: row.this_practice, previous: row.last_practice },
    correct: { current: row.this_correct, previous: row.last_correct },
    tasks: { current: row.this_tasks, previous: row.last_tasks },
    challenges: { current: row.this_challenges, previous: row.last_challenges },
  }));
};

export type ImpactRow = {
  teenId: string;
  displayName: string;
  totalPoints: number;
  totalLessons: number;
  totalTasks: number;
  totalChallenges: number;
};

/** All-time totals per visible teen, for the cumulative impact view. */
export const getImpactSummary = async (): Promise<ImpactRow[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("impact_summary");
  if (error) throw new Error(`Could not load the impact summary: ${error.message}`);

  return data.map((row) => ({
    teenId: row.teen_id,
    displayName: row.display_name,
    totalPoints: row.total_points,
    totalLessons: row.total_lessons,
    totalTasks: row.total_tasks,
    totalChallenges: row.total_challenges,
  }));
};

export type ScreenLimit = { weekdayMinutes: number; weekendMinutes: number };

/** The agreed screen-time limits for the teens the caller can see, by teen id. */
export const getScreenLimits = async (): Promise<Map<string, ScreenLimit>> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("screen_limits")
    .select("teen_id, weekday_minutes, weekend_minutes");

  if (error) throw new Error(`Could not load the screen-time limits: ${error.message}`);

  const limits = new Map<string, ScreenLimit>();
  for (const row of data) {
    limits.set(row.teen_id, {
      weekdayMinutes: row.weekday_minutes,
      weekendMinutes: row.weekend_minutes,
    });
  }
  return limits;
};

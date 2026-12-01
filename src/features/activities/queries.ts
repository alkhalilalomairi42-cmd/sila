import "server-only";

import { createClient } from "@/lib/supabase/server";

export type FamilyActivity = { title: string; body: string };

/**
 * One family activity suggestion, rotating by the day so a family sees a
 * fresh idea each time without any per-user state.
 */
export const getDailyFamilyActivity = async (): Promise<FamilyActivity | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("family_activities")
    .select("title, body")
    .order("position", { ascending: true });

  if (error) throw new Error(`Could not load the family activities: ${error.message}`);
  if (data.length === 0) return null;

  // Days since an epoch, so every family sees the same one on a given day.
  const dayNumber = Math.floor(Date.now() / 86_400_000);
  return data[dayNumber % data.length] ?? null;
};

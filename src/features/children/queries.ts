import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { ChildBand } from "./schemas";

export type Child = {
  id: string;
  displayName: string;
  ageBand: ChildBand;
  weekdayMinutes: number;
  weekendMinutes: number;
};

/** The children in the signed-in parent's family. Row-level security scopes it. */
export const getChildren = async (): Promise<Child[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("children")
    .select("id, display_name, age_band, weekday_minutes, weekend_minutes")
    .order("created_at", { ascending: true });

  if (error) throw new Error(`Could not load the children: ${error.message}`);

  return data.map((row) => ({
    id: row.id,
    displayName: row.display_name,
    ageBand: row.age_band as ChildBand,
    weekdayMinutes: row.weekday_minutes,
    weekendMinutes: row.weekend_minutes,
  }));
};

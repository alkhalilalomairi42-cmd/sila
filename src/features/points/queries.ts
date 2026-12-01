import "server-only";

import { createClient } from "@/lib/supabase/server";

/**
 * Point totals keyed by teen id: a teen gets their own, a parent gets
 * those of the teens in the family. A teen with no points is absent.
 */
export const getPointsTotals = async (): Promise<Map<string, number>> => {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("points_totals");

  if (error) throw new Error(`Could not load the points: ${error.message}`);
  return new Map(data.map((row) => [row.teen_id, row.total]));
};

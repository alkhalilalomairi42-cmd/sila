import "server-only";

import { createClient } from "@/lib/supabase/server";

export type CareerPath = { sector: string; title: string; body: string };

/** Vision 2040 career pathways, shown to teens as inspiration. */
export const getCareerPaths = async (): Promise<CareerPath[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("career_paths")
    .select("sector, title, body")
    .order("position", { ascending: true });

  if (error) throw new Error(`Could not load the career paths: ${error.message}`);
  return data.map((row) => ({ sector: row.sector, title: row.title, body: row.body }));
};

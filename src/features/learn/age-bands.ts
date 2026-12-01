import type { Enums } from "@/lib/supabase/database.types";

export type AgeBand = Enums<"age_band">;
export type PracticeKind = Enums<"practice_kind">;

export const AGE_BANDS = ["13-14", "15-16", "17-19"] as const satisfies readonly AgeBand[];
export const PRACTICE_KINDS = ["reading", "math"] as const satisfies readonly PracticeKind[];

/** Every practice question offers this many options. */
export const OPTION_COUNT = 3;

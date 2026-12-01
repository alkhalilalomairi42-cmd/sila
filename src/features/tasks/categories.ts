import { ar } from "@/i18n/ar";
import type { Enums } from "@/lib/supabase/database.types";

export type TaskCategory = Enums<"task_category">;

type CategoryStyle = {
  label: string;
  /** Emoji shown in the task's coloured tile. */
  icon: string;
  /** Tailwind class for the soft background of that tile. */
  tileClass: string;
  /** Tailwind class for the small coloured dot beside the label. */
  dotClass: string;
};

/**
 * Typed as a full Record, so adding a category to the database enum fails
 * the type check here until it is given a label, an icon and a colour.
 */
export const TASK_CATEGORIES: Record<TaskCategory, CategoryStyle> = {
  study: { label: ar.tasks.categories.study, icon: "📘", tileClass: "bg-primary-soft", dotClass: "bg-primary" },
  home: { label: ar.tasks.categories.home, icon: "🏠", tileClass: "bg-accent-soft", dotClass: "bg-accent" },
  sport: { label: ar.tasks.categories.sport, icon: "⚽", tileClass: "bg-warning-soft", dotClass: "bg-warning" },
  play: { label: ar.tasks.categories.play, icon: "🎮", tileClass: "bg-purple-soft", dotClass: "bg-purple" },
  prayer: { label: ar.tasks.categories.prayer, icon: "🕌", tileClass: "bg-success-soft", dotClass: "bg-success" },
};

// Object.keys widens to string[]; the Record type above is what guarantees
// these are exactly the TaskCategory values.
export const TASK_CATEGORY_KEYS = Object.keys(TASK_CATEGORIES) as [TaskCategory, ...TaskCategory[]];

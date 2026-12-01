"use server";

import { revalidatePath } from "next/cache";
import { ar } from "@/i18n/ar";
import type { ActionState } from "@/lib/action-state";
import { requireTeen } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { textValue } from "@/lib/validation";
import { completeSchema } from "./schemas";

/**
 * Records the teen's answer to one awareness lesson. The database checks it
 * and awards the points; the page then shows the result.
 */
export const completeLesson = async (
  _previous: ActionState<"choice">,
  formData: FormData,
): Promise<ActionState<"choice">> => {
  await requireTeen();

  const parsed = completeSchema.safeParse({
    lessonId: textValue(formData, "lessonId"),
    choice: textValue(formData, "choice"),
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: { choice: ar.awareness.chooseAnswer } };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("complete_awareness_lesson", {
    lesson: parsed.data.lessonId,
    chosen: parsed.data.choice,
  });

  // Done already (another tab, double submit): reloading shows the result.
  if (error && !error.message.includes("masar:already_done")) {
    return { status: "error", message: ar.common.genericError };
  }

  revalidatePath(ROUTES.learn);
  return { status: "success" };
};

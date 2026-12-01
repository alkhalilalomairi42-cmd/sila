"use server";

import { revalidatePath } from "next/cache";
import { ar } from "@/i18n/ar";
import type { ActionState } from "@/lib/action-state";
import { requireTeen } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { textValue } from "@/lib/validation";
import { ageBandSchema, answerSchema } from "./schemas";

const errors = ar.learn.errors;

export const setAgeBand = async (
  _previous: ActionState<"ageBand">,
  formData: FormData,
): Promise<ActionState<"ageBand">> => {
  const teen = await requireTeen();

  const parsed = ageBandSchema.safeParse(textValue(formData, "ageBand"));
  if (!parsed.success) {
    return { status: "error", fieldErrors: { ageBand: errors.ageBandInvalid } };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ age_band: parsed.data })
    .eq("id", teen.id);

  if (error) return { status: "error", message: ar.common.genericError };

  revalidatePath(ROUTES.learn);
  return { status: "success" };
};

/**
 * Records the teen's one answer to a question of today's practice. The
 * database checks it and awards the points; the page then shows the result.
 */
export const answerPractice = async (
  _previous: ActionState<"choice">,
  formData: FormData,
): Promise<ActionState<"choice">> => {
  await requireTeen();

  const parsed = answerSchema.safeParse({
    kind: textValue(formData, "kind"),
    choice: textValue(formData, "choice"),
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: { choice: errors.choiceRequired } };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("answer_daily_practice", {
    question_kind: parsed.data.kind,
    chosen_option: parsed.data.choice,
  });

  // Answered already, from another tab or a double submit: not an error
  // worth showing. Reloading the page displays the recorded answer.
  if (error && !error.message.includes("masar:already_answered")) {
    return { status: "error", message: ar.common.genericError };
  }

  revalidatePath(ROUTES.learn);
  return { status: "success" };
};

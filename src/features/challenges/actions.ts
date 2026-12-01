"use server";

import { revalidatePath } from "next/cache";
import { ar } from "@/i18n/ar";
import type { ActionState } from "@/lib/action-state";
import { requireTeen } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { textValue, toFieldErrors } from "@/lib/validation";
import {
  editSubmissionSchema,
  submissionIdSchema,
  submitSchema,
  type EditField,
  type SubmitField,
} from "./schemas";

const errors = ar.challenges.errors;

/** A failed insert blocked by the open/deadline rule, not a server fault. */
const isClosed = (message: string): boolean => message.includes("row-level security");
const isDuplicate = (message: string): boolean => /duplicate key|unique/i.test(message);

export const submitToChallenge = async (
  _previous: ActionState<SubmitField>,
  formData: FormData,
): Promise<ActionState<SubmitField>> => {
  await requireTeen();

  const values = { workUrl: textValue(formData, "workUrl"), note: textValue(formData, "note") };
  const parsed = submitSchema.safeParse({
    challengeId: textValue(formData, "challengeId"),
    ...values,
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("challenge_submissions").insert({
    challenge_id: parsed.data.challengeId,
    work_url: parsed.data.workUrl,
    note: parsed.data.note ?? null,
  });

  if (error) {
    const message = isDuplicate(error.message)
      ? errors.alreadySubmitted
      : isClosed(error.message)
        ? errors.closed
        : ar.common.genericError;
    return { status: "error", message, values };
  }

  revalidatePath(ROUTES.challenges);
  return { status: "success" };
};

export const editSubmission = async (
  _previous: ActionState<EditField>,
  formData: FormData,
): Promise<ActionState<EditField>> => {
  await requireTeen();

  const values = { workUrl: textValue(formData, "workUrl") };
  const parsed = editSubmissionSchema.safeParse({
    submissionId: textValue(formData, "submissionId"),
    ...values,
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("challenge_submissions")
    .update({ work_url: parsed.data.workUrl })
    .eq("id", parsed.data.submissionId);

  if (error) return { status: "error", message: ar.common.genericError, values };

  revalidatePath(ROUTES.challenges);
  return { status: "success" };
};

export const withdrawSubmission = async (formData: FormData): Promise<void> => {
  await requireTeen();

  const submissionId = submissionIdSchema.parse(textValue(formData, "submissionId"));

  const supabase = await createClient();
  const { error } = await supabase
    .from("challenge_submissions")
    .delete()
    .eq("id", submissionId);

  if (error) throw new Error(`Could not withdraw the submission: ${error.message}`);
  revalidatePath(ROUTES.challenges);
};

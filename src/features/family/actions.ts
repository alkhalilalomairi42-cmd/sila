"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ar } from "@/i18n/ar";
import type { ActionState } from "@/lib/action-state";
import { requireParent, requireProfile } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { textValue, toFieldErrors } from "@/lib/validation";
import {
  createFamilySchema,
  joinFamilySchema,
  type CreateFamilyField,
  type JoinFamilyField,
} from "./schemas";

const errors = ar.onboarding.errors;

/** The database reports these as `masar:<reason>`; see the migrations. */
const isAlreadyInFamily = (message: string): boolean =>
  message.includes("masar:already_in_family");

export const createFamily = async (
  _previous: ActionState<CreateFamilyField>,
  formData: FormData,
): Promise<ActionState<CreateFamilyField>> => {
  await requireProfile();

  const values = { name: textValue(formData, "name") };
  const parsed = createFamilySchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("create_family", { family_name: parsed.data.name });

  if (error) {
    const message = isAlreadyInFamily(error.message)
      ? errors.alreadyInFamily
      : ar.common.genericError;
    return { status: "error", message, values };
  }

  // Straight to the page that shows the invite code to share.
  redirect(ROUTES.family);
};

export const joinFamily = async (
  _previous: ActionState<JoinFamilyField>,
  formData: FormData,
): Promise<ActionState<JoinFamilyField>> => {
  await requireProfile();

  const values = { code: textValue(formData, "code") };
  const parsed = joinFamilySchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const supabase = await createClient();
  const { data: result, error } = await supabase.rpc("join_family", {
    invite_code: parsed.data.code,
  });

  if (error) {
    const message = isAlreadyInFamily(error.message)
      ? errors.alreadyInFamily
      : ar.common.genericError;
    return { status: "error", message, values };
  }
  if (result === "invalid_code") {
    return { status: "error", fieldErrors: { code: errors.invalidCode }, values };
  }
  if (result === "too_many_attempts") {
    return { status: "error", message: errors.tooManyAttempts, values };
  }
  if (result !== "joined") {
    return { status: "error", message: ar.common.genericError, values };
  }

  // The home page sends each role to its own start page.
  redirect(ROUTES.home);
};

export const rotateInviteCode = async (): Promise<void> => {
  await requireParent();

  const supabase = await createClient();
  const { error } = await supabase.rpc("rotate_family_invite_code");
  if (error) throw new Error(`Could not rotate the invite code: ${error.message}`);

  revalidatePath(ROUTES.family);
};

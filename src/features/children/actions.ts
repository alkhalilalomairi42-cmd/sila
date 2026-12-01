"use server";

import { revalidatePath } from "next/cache";
import { ar } from "@/i18n/ar";
import type { ActionState } from "@/lib/action-state";
import { requireParent } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { textValue, toFieldErrors } from "@/lib/validation";
import { childAccountsEnabled } from "./config";
import {
  addChildSchema,
  editChildSchema,
  removeChildSchema,
  type AddChildField,
  type EditChildField,
} from "./schemas";

/** Refuses every write while the feature is gated off. */
const gateOpen = (): boolean => childAccountsEnabled();

export const addChild = async (
  _previous: ActionState<AddChildField>,
  formData: FormData,
): Promise<ActionState<AddChildField>> => {
  await requireParent();
  if (!gateOpen()) return { status: "error", message: ar.children.gatedError };

  const values = {
    displayName: textValue(formData, "displayName"),
    band: textValue(formData, "band"),
  };
  const parsed = addChildSchema.safeParse(values);
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("add_child", {
    child_name: parsed.data.displayName,
    band: parsed.data.band,
  });
  if (error) return { status: "error", message: ar.common.genericError, values };

  revalidatePath(ROUTES.family);
  return { status: "success" };
};

export const editChild = async (
  _previous: ActionState<EditChildField>,
  formData: FormData,
): Promise<ActionState<EditChildField>> => {
  await requireParent();
  if (!gateOpen()) return { status: "error", message: ar.children.gatedError };

  const values = {
    displayName: textValue(formData, "displayName"),
    band: textValue(formData, "band"),
    weekday: textValue(formData, "weekday"),
    weekend: textValue(formData, "weekend"),
  };
  const parsed = editChildSchema.safeParse({
    childId: textValue(formData, "childId"),
    ...values,
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("update_child", {
    child: parsed.data.childId,
    child_name: parsed.data.displayName,
    band: parsed.data.band,
    weekday: parsed.data.weekday,
    weekend: parsed.data.weekend,
  });
  if (error) return { status: "error", message: ar.common.genericError, values };

  revalidatePath(ROUTES.family);
  return { status: "success" };
};

export const removeChild = async (formData: FormData): Promise<void> => {
  await requireParent();
  if (!gateOpen()) return;

  const parsed = removeChildSchema.safeParse({ childId: textValue(formData, "childId") });
  if (!parsed.success) return;

  const supabase = await createClient();
  const { error } = await supabase.rpc("remove_child", { child: parsed.data.childId });
  if (error) throw new Error(`Could not remove the child: ${error.message}`);

  revalidatePath(ROUTES.family);
};

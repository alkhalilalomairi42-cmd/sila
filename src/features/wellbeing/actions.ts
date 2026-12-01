"use server";

import { revalidatePath } from "next/cache";
import { ar } from "@/i18n/ar";
import type { ActionState } from "@/lib/action-state";
import { requireParent } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { textValue, toFieldErrors } from "@/lib/validation";
import { limitSchema, type LimitField } from "./schemas";

/** A parent sets the agreed daily screen-time limits for one of their teens. */
export const setScreenLimit = async (
  _previous: ActionState<LimitField>,
  formData: FormData,
): Promise<ActionState<LimitField>> => {
  await requireParent();

  const values = {
    weekday: textValue(formData, "weekday"),
    weekend: textValue(formData, "weekend"),
  };
  const parsed = limitSchema.safeParse({
    teenId: textValue(formData, "teenId"),
    ...values,
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("set_screen_limit", {
    teen: parsed.data.teenId,
    weekday: parsed.data.weekday,
    weekend: parsed.data.weekend,
  });

  if (error) return { status: "error", message: ar.common.genericError, values };

  revalidatePath(ROUTES.overview);
  return { status: "success" };
};

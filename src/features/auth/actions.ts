"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ar } from "@/i18n/ar";
import type { ActionState } from "@/lib/action-state";
import { ROUTES } from "@/lib/routes";
import { createClient } from "@/lib/supabase/server";
import { textValue, toFieldErrors } from "@/lib/validation";
import { signInSchema, signUpSchema, type SignInField, type SignUpField } from "./schemas";

const errors = ar.auth.errors;

/** The address confirmation emails link back to. */
const confirmationUrl = async (): Promise<string> => {
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? (await headers()).get("origin") ?? "";
  return `${origin}${ROUTES.authConfirm}`;
};

export const signIn = async (
  _previous: ActionState<SignInField>,
  formData: FormData,
): Promise<ActionState<SignInField>> => {
  const values = { email: textValue(formData, "email") };
  const parsed = signInSchema.safeParse({
    ...values,
    password: textValue(formData, "password"),
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error?.code === "email_not_confirmed") {
    await supabase.auth.resend({
      type: "signup",
      email: parsed.data.email,
      options: { emailRedirectTo: await confirmationUrl() },
    });
    return { status: "error", message: errors.emailNotConfirmed, values };
  }
  if (error) {
    return { status: "error", message: errors.invalidCredentials, values };
  }

  redirect(ROUTES.home);
};

export const signUp = async (
  _previous: ActionState<SignUpField>,
  formData: FormData,
): Promise<ActionState<SignUpField>> => {
  const values = {
    displayName: textValue(formData, "displayName"),
    email: textValue(formData, "email"),
  };
  const parsed = signUpSchema.safeParse({
    ...values,
    password: textValue(formData, "password"),
    role: textValue(formData, "role"),
  });
  if (!parsed.success) {
    return { status: "error", fieldErrors: toFieldErrors(parsed.error), values };
  }

  const { displayName, email, password, role } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      // Read by the database trigger that creates the profile.
      data: { role, display_name: displayName },
      emailRedirectTo: await confirmationUrl(),
    },
  });

  if (error?.code === "weak_password") {
    return { status: "error", fieldErrors: { password: errors.weakPassword }, values };
  }
  if (error) {
    return { status: "error", message: errors.signUpFailed, values };
  }

  // With email confirmation on, there is no session until the link is opened.
  redirect(data.session ? ROUTES.home : ROUTES.checkEmail);
};

export const signOut = async (): Promise<void> => {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect(ROUTES.login);
};

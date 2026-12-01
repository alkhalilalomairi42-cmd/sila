"use client";

import { useActionState } from "react";
import { Field, Input } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { signIn } from "../actions";
import type { SignInField } from "../schemas";

const t = ar.auth;

export const LoginForm = ({ initialMessage }: { initialMessage?: string }) => {
  const [state, formAction] = useActionState<ActionState<SignInField>, FormData>(signIn, IDLE);
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const values = state.status === "error" ? state.values : undefined;
  const message = state.status === "error" ? state.message : initialMessage;

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <FormMessage message={message} />
      <Field id="email" label={t.fields.email} error={fieldErrors?.email}>
        <Input
          id="email"
          name="email"
          type="email"
          dir="ltr"
          autoComplete="email"
          inputMode="email"
          defaultValue={values?.email}
          required
          error={fieldErrors?.email}
        />
      </Field>
      <Field id="password" label={t.fields.password} error={fieldErrors?.password}>
        <Input
          id="password"
          name="password"
          type="password"
          dir="ltr"
          autoComplete="current-password"
          required
          error={fieldErrors?.password}
        />
      </Field>
      <SubmitButton variant="primary">{t.login.submit}</SubmitButton>
    </form>
  );
};

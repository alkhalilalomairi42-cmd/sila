"use client";

import { useActionState } from "react";
import { Field, Input } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { joinFamily } from "../actions";
import type { JoinFamilyField } from "../schemas";

const t = ar.onboarding.join;

export const JoinFamilyForm = ({ variant }: { variant: "primary" | "secondary" }) => {
  const [state, formAction] = useActionState<ActionState<JoinFamilyField>, FormData>(
    joinFamily,
    IDLE,
  );
  const error = state.status === "error" ? state : undefined;

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <FormMessage message={error?.message} />
      <Field id="family-code" label={t.codeLabel} error={error?.fieldErrors?.code}>
        <Input
          id="family-code"
          name="code"
          dir="ltr"
          placeholder={t.codePlaceholder}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={40}
          defaultValue={error?.values?.code}
          required
          className="font-mono tracking-widest uppercase placeholder:tracking-normal"
          error={error?.fieldErrors?.code}
        />
      </Field>
      <SubmitButton variant={variant}>{t.submit}</SubmitButton>
    </form>
  );
};

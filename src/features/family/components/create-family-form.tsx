"use client";

import { useActionState } from "react";
import { Field, Input } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { createFamily } from "../actions";
import type { CreateFamilyField } from "../schemas";

const t = ar.onboarding.create;

export const CreateFamilyForm = () => {
  const [state, formAction] = useActionState<ActionState<CreateFamilyField>, FormData>(
    createFamily,
    IDLE,
  );
  const error = state.status === "error" ? state : undefined;

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <FormMessage message={error?.message} />
      <Field id="family-name" label={t.nameLabel} error={error?.fieldErrors?.name}>
        <Input
          id="family-name"
          name="name"
          placeholder={t.namePlaceholder}
          maxLength={60}
          defaultValue={error?.values?.name}
          required
          error={error?.fieldErrors?.name}
        />
      </Field>
      <SubmitButton variant="primary">{t.submit}</SubmitButton>
    </form>
  );
};

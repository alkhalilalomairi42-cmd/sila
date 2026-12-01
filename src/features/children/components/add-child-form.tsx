"use client";

import { useActionState } from "react";
import { Field, Input } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils/cn";
import { addChild } from "../actions";
import { CHILD_BANDS, type AddChildField } from "../schemas";

const t = ar.children;

export const AddChildForm = () => {
  const [state, formAction] = useActionState<ActionState<AddChildField>, FormData>(addChild, IDLE);
  const error = state.status === "error" ? state : undefined;

  return (
    <form action={formAction} className="grid gap-3">
      <FormMessage message={error?.message} />
      <Field id="child-name" label={t.add.name} error={error?.fieldErrors?.displayName}>
        <Input
          id="child-name"
          name="displayName"
          maxLength={60}
          defaultValue={error?.values?.displayName}
          required
          error={error?.fieldErrors?.displayName}
        />
      </Field>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="mb-1.5 text-sm font-medium">{t.add.band}</legend>
        {CHILD_BANDS.map((band) => (
          <label
            key={band}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-border-strong bg-card text-sm font-medium text-muted-foreground",
              "has-checked:border-primary has-checked:bg-primary-soft has-checked:text-primary",
            )}
          >
            <input type="radio" name="band" value={band} required className="sr-only" />
            {t.bands[band]}
          </label>
        ))}
      </fieldset>
      <SubmitButton variant="primary">{t.add.submit}</SubmitButton>
    </form>
  );
};

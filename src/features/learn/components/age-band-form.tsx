"use client";

import { useActionState } from "react";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { cn } from "@/lib/utils/cn";
import { setAgeBand } from "../actions";
import { AGE_BANDS, type AgeBand } from "../age-bands";

const t = ar.learn.ageBand;

type AgeBandFormProps = {
  current?: AgeBand;
  submitLabel: string;
};

export const AgeBandForm = ({ current, submitLabel }: AgeBandFormProps) => {
  const [state, formAction] = useActionState<ActionState<"ageBand">, FormData>(setAgeBand, IDLE);
  const error = state.status === "error" ? state : undefined;

  return (
    <form action={formAction} className="grid gap-3">
      <FormMessage message={error?.message ?? error?.fieldErrors?.ageBand} />
      <fieldset className="grid grid-cols-3 gap-2">
        <legend className="sr-only">{t.heading}</legend>
        {AGE_BANDS.map((band) => (
          <label
            key={band}
            className={cn(
              "flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-border-strong bg-card text-sm font-medium text-muted-foreground",
              "has-checked:border-primary has-checked:bg-primary-soft has-checked:text-primary",
              "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary",
            )}
          >
            <input
              type="radio"
              name="ageBand"
              value={band}
              defaultChecked={band === current}
              required
              className="sr-only"
            />
            {t.option(band)}
          </label>
        ))}
      </fieldset>
      <SubmitButton variant="primary">{submitLabel}</SubmitButton>
    </form>
  );
};

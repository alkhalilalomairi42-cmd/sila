"use client";

import { useActionState } from "react";
import { Field, Input } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { setScreenLimit } from "../actions";
import type { LimitField } from "../schemas";

const t = ar.wellbeing.limit;

type Props = {
  teenId: string;
  weekdayMinutes: number;
  weekendMinutes: number;
};

export const LimitForm = ({ teenId, weekdayMinutes, weekendMinutes }: Props) => {
  const [state, formAction] = useActionState<ActionState<LimitField>, FormData>(
    setScreenLimit,
    IDLE,
  );
  const error = state.status === "error" ? state : undefined;

  return (
    <form action={formAction} className="grid gap-3">
      <input type="hidden" name="teenId" value={teenId} />
      <FormMessage message={error?.message} />
      <div className="grid grid-cols-2 gap-3">
        <Field id={`weekday-${teenId}`} label={t.weekday} error={error?.fieldErrors?.weekday}>
          <Input
            id={`weekday-${teenId}`}
            name="weekday"
            type="number"
            inputMode="numeric"
            min={0}
            max={1440}
            defaultValue={error?.values?.weekday ?? String(weekdayMinutes)}
            required
            error={error?.fieldErrors?.weekday}
          />
        </Field>
        <Field id={`weekend-${teenId}`} label={t.weekend} error={error?.fieldErrors?.weekend}>
          <Input
            id={`weekend-${teenId}`}
            name="weekend"
            type="number"
            inputMode="numeric"
            min={0}
            max={1440}
            defaultValue={error?.values?.weekend ?? String(weekendMinutes)}
            required
            error={error?.fieldErrors?.weekend}
          />
        </Field>
      </div>
      <SubmitButton variant="secondary" size="sm">
        {t.save}
      </SubmitButton>
    </form>
  );
};

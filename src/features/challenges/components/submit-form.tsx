"use client";

import { useActionState } from "react";
import { Field, Input } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { submitToChallenge } from "../actions";
import type { SubmitField } from "../schemas";

const t = ar.challenges.form;

export const SubmitForm = ({ challengeId }: { challengeId: string }) => {
  const [state, formAction] = useActionState<ActionState<SubmitField>, FormData>(
    submitToChallenge,
    IDLE,
  );
  const error = state.status === "error" ? state : undefined;

  return (
    <form action={formAction} className="grid gap-3">
      <input type="hidden" name="challengeId" value={challengeId} />
      <FormMessage message={error?.message} />
      <Field id={`work-${challengeId}`} label={t.urlLabel} hint={t.urlHint} error={error?.fieldErrors?.workUrl}>
        <Input
          id={`work-${challengeId}`}
          name="workUrl"
          type="url"
          dir="ltr"
          inputMode="url"
          placeholder={t.urlPlaceholder}
          defaultValue={error?.values?.workUrl}
          required
          error={error?.fieldErrors?.workUrl}
        />
      </Field>
      <Field id={`note-${challengeId}`} label={t.noteLabel} error={error?.fieldErrors?.note}>
        <Input
          id={`note-${challengeId}`}
          name="note"
          placeholder={t.notePlaceholder}
          maxLength={500}
          defaultValue={error?.values?.note}
          error={error?.fieldErrors?.note}
        />
      </Field>
      <SubmitButton variant="primary">{t.submit}</SubmitButton>
    </form>
  );
};

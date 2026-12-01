"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { editSubmission, withdrawSubmission } from "../actions";
import type { Submission } from "../queries";
import type { EditField } from "../schemas";

const t = ar.challenges.submitted;

/** Shown in place of the form once the teen has submitted to a challenge. */
export const SubmittedPanel = ({ submission }: { submission: Submission }) => {
  const [state, formAction] = useActionState<ActionState<EditField>, FormData>(
    editSubmission,
    IDLE,
  );
  const [isEditing, setIsEditing] = useState(false);
  const error = state.status === "error" ? state : undefined;
  // Close the editor once the edit has gone through.
  const showEditor = isEditing && state.status !== "success";

  return (
    <div className="grid gap-3">
      <p className="flex items-center gap-2 text-sm font-medium text-success">
        <span className="inline-block size-2 rounded-full bg-success" aria-hidden="true" />
        {t.label}
      </p>
      <p className="text-[13px] text-muted-foreground">{t.note}</p>

      <div className="rounded-lg bg-muted p-3">
        <p className="text-xs text-muted-foreground">{t.yourWork}</p>
        <a
          href={submission.workUrl}
          dir="ltr"
          className="block truncate text-sm text-primary underline-offset-4 hover:underline"
        >
          {submission.workUrl}
        </a>
      </div>

      {showEditor ? (
        <form action={formAction} className="grid gap-3">
          <input type="hidden" name="submissionId" value={submission.id} />
          <FormMessage message={error?.message} />
          <Field id={`edit-${submission.id}`} label={t.yourWork} error={error?.fieldErrors?.workUrl}>
            <Input
              id={`edit-${submission.id}`}
              name="workUrl"
              type="url"
              dir="ltr"
              inputMode="url"
              defaultValue={error?.values?.workUrl ?? submission.workUrl}
              required
              error={error?.fieldErrors?.workUrl}
            />
          </Field>
          <div className="flex gap-2">
            <SubmitButton variant="primary" size="sm">
              {t.save}
            </SubmitButton>
            <Button variant="ghost" size="sm" onClick={() => setIsEditing(false)}>
              {ar.common.cancel}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => setIsEditing(true)}>
            {t.edit}
          </Button>
          <form action={withdrawSubmission}>
            <input type="hidden" name="submissionId" value={submission.id} />
            <SubmitButton size="sm" variant="danger">
              {t.withdraw}
            </SubmitButton>
          </form>
        </div>
      )}
    </div>
  );
};

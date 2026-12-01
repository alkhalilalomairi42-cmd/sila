"use client";

import { useActionState } from "react";
import { Field, Input, Select } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { editChild, removeChild } from "../actions";
import type { Child } from "../queries";
import { CHILD_BANDS, type EditChildField } from "../schemas";

const t = ar.children;

export const ChildItem = ({ child }: { child: Child }) => {
  const [state, formAction] = useActionState<ActionState<EditChildField>, FormData>(
    editChild,
    IDLE,
  );
  const error = state.status === "error" ? state : undefined;

  return (
    <div className="rounded-lg border border-border p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold">{child.displayName}</p>
          <p className="text-[13px] text-muted-foreground">{t.bands[child.ageBand]}</p>
        </div>
        <form action={removeChild}>
          <input type="hidden" name="childId" value={child.id} />
          <SubmitButton variant="ghost" size="sm">
            {t.item.remove}
          </SubmitButton>
        </form>
      </div>

      <details className="mt-2 text-sm">
        <summary className="cursor-pointer py-1 text-muted-foreground">{t.item.edit}</summary>
        <form action={formAction} className="mt-2 grid gap-3">
          <input type="hidden" name="childId" value={child.id} />
          <FormMessage message={error?.message} />
          <Field id={`name-${child.id}`} label={t.add.name} error={error?.fieldErrors?.displayName}>
            <Input
              id={`name-${child.id}`}
              name="displayName"
              maxLength={60}
              defaultValue={error?.values?.displayName ?? child.displayName}
              required
              error={error?.fieldErrors?.displayName}
            />
          </Field>
          <Field id={`band-${child.id}`} label={t.add.band} error={error?.fieldErrors?.band}>
            <Select
              id={`band-${child.id}`}
              name="band"
              defaultValue={error?.values?.band ?? child.ageBand}
              error={error?.fieldErrors?.band}
            >
              {CHILD_BANDS.map((band) => (
                <option key={band} value={band}>
                  {t.bands[band]}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field
              id={`weekday-${child.id}`}
              label={t.item.weekday}
              error={error?.fieldErrors?.weekday}
            >
              <Input
                id={`weekday-${child.id}`}
                name="weekday"
                type="number"
                inputMode="numeric"
                min={0}
                max={1440}
                defaultValue={error?.values?.weekday ?? String(child.weekdayMinutes)}
                required
                error={error?.fieldErrors?.weekday}
              />
            </Field>
            <Field
              id={`weekend-${child.id}`}
              label={t.item.weekend}
              error={error?.fieldErrors?.weekend}
            >
              <Input
                id={`weekend-${child.id}`}
                name="weekend"
                type="number"
                inputMode="numeric"
                min={0}
                max={1440}
                defaultValue={error?.values?.weekend ?? String(child.weekendMinutes)}
                required
                error={error?.fieldErrors?.weekend}
              />
            </Field>
          </div>
          <SubmitButton variant="secondary" size="sm">
            {t.item.save}
          </SubmitButton>
        </form>
      </details>
    </div>
  );
};

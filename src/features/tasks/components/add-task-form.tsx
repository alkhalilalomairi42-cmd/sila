"use client";

import { useActionState } from "react";
import { Field, Input, Select } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import { addTask } from "../actions";
import { TASK_CATEGORIES, TASK_CATEGORY_KEYS } from "../categories";
import type { AddTaskField } from "../schemas";

const t = ar.tasks.form;

export const AddTaskForm = () => {
  const [state, formAction] = useActionState<ActionState<AddTaskField>, FormData>(addTask, IDLE);
  // After a successful add React clears the form; after an error the
  // values come back so the teen does not have to retype them.
  const error = state.status === "error" ? state : undefined;

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <FormMessage message={error?.message} />
      <Field id="task-title" label={t.titleLabel} error={error?.fieldErrors?.title}>
        <Input
          id="task-title"
          name="title"
          placeholder={t.titlePlaceholder}
          maxLength={60}
          defaultValue={error?.values?.title}
          required
          error={error?.fieldErrors?.title}
        />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field id="task-category" label={t.categoryLabel} error={error?.fieldErrors?.category}>
          <Select
            id="task-category"
            name="category"
            defaultValue={error?.values?.category ?? TASK_CATEGORY_KEYS[0]}
            error={error?.fieldErrors?.category}
          >
            {TASK_CATEGORY_KEYS.map((key) => (
              <option key={key} value={key}>
                {TASK_CATEGORIES[key].label}
              </option>
            ))}
          </Select>
        </Field>
        <Field id="task-time" label={t.timeLabel} error={error?.fieldErrors?.scheduledTime}>
          <Input
            id="task-time"
            name="scheduledTime"
            type="time"
            defaultValue={error?.values?.scheduledTime}
            required
            error={error?.fieldErrors?.scheduledTime}
          />
        </Field>
      </div>
      <SubmitButton variant="primary">{t.submit}</SubmitButton>
    </form>
  );
};

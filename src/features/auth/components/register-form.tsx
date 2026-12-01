"use client";

import { useActionState, useState } from "react";
import { Field, Input } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { SubmitButton } from "@/components/ui/submit-button";
import { ar } from "@/i18n/ar";
import { IDLE, type ActionState } from "@/lib/action-state";
import type { UserRole } from "@/lib/dal/session";
import { cn } from "@/lib/utils/cn";
import { signUp } from "../actions";
import type { SignUpField } from "../schemas";

const t = ar.auth;

const ROLE_NOTES: Record<UserRole, string> = {
  teen: t.register.teenNote,
  parent: t.register.parentNote,
};

const ROLES: UserRole[] = ["teen", "parent"];

export const RegisterForm = () => {
  const [state, formAction] = useActionState<ActionState<SignUpField>, FormData>(signUp, IDLE);
  const [role, setRole] = useState<UserRole>("teen");
  const fieldErrors = state.status === "error" ? state.fieldErrors : undefined;
  const values = state.status === "error" ? state.values : undefined;

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      <FormMessage message={state.status === "error" ? state.message : undefined} />

      <fieldset className="grid gap-1.5">
        <legend className="mb-1.5 text-sm font-medium">{t.fields.role}</legend>
        <div className="grid grid-cols-2 gap-2">
          {ROLES.map((option) => (
            <label
              key={option}
              className={cn(
                "flex min-h-11 cursor-pointer items-center justify-center rounded-lg border text-sm font-medium",
                "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary",
                role === option
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-border-strong bg-card text-muted-foreground",
              )}
            >
              <input
                type="radio"
                name="role"
                value={option}
                checked={role === option}
                onChange={() => setRole(option)}
                className="sr-only"
              />
              {ar.roles[option]}
            </label>
          ))}
        </div>
        <p className="text-[13px] text-muted-foreground">{fieldErrors?.role ?? ROLE_NOTES[role]}</p>
      </fieldset>

      <Field id="displayName" label={t.fields.displayName} error={fieldErrors?.displayName}>
        <Input
          id="displayName"
          name="displayName"
          autoComplete="given-name"
          placeholder={t.fields.displayNamePlaceholder}
          maxLength={40}
          defaultValue={values?.displayName}
          required
          error={fieldErrors?.displayName}
        />
      </Field>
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
      <Field
        id="password"
        label={t.fields.password}
        hint={t.fields.passwordHint}
        error={fieldErrors?.password}
      >
        <Input
          id="password"
          name="password"
          type="password"
          dir="ltr"
          autoComplete="new-password"
          minLength={8}
          required
          error={fieldErrors?.password}
        />
      </Field>
      <SubmitButton variant="primary">{t.register.submit}</SubmitButton>
    </form>
  );
};

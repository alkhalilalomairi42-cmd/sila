import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const CONTROL_CLASSES =
  "min-h-11 w-full rounded-lg border border-border-strong bg-card px-3 text-base " +
  "placeholder:text-muted-foreground aria-invalid:border-danger";

type FieldProps = {
  /** Must match the `id` of the control passed as children. */
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
};

export const errorId = (fieldId: string): string => `${fieldId}-error`;

/** A label, its control, and the hint or error that belongs to it. */
export const Field = ({ id, label, hint, error, children }: FieldProps) => (
  <div className="grid gap-1.5">
    <label htmlFor={id} className="text-sm font-medium">
      {label}
    </label>
    {children}
    {error ? (
      <p id={errorId(id)} className="text-[13px] text-danger">
        {error}
      </p>
    ) : hint ? (
      <p className="text-[13px] text-muted-foreground">{hint}</p>
    ) : null}
  </div>
);

type ControlProps = { id: string; error?: string };

const describedBy = ({ id, error }: ControlProps) =>
  error ? { "aria-invalid": true, "aria-describedby": errorId(id) } : {};

export const Input = ({
  id,
  error,
  className,
  ...props
}: ComponentProps<"input"> & ControlProps) => (
  <input
    id={id}
    className={cn(CONTROL_CLASSES, className)}
    {...describedBy({ id, error })}
    {...props}
  />
);

export const Select = ({
  id,
  error,
  className,
  ...props
}: ComponentProps<"select"> & ControlProps) => (
  <select
    id={id}
    className={cn(CONTROL_CLASSES, className)}
    {...describedBy({ id, error })}
    {...props}
  />
);

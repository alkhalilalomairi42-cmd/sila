"use client";

import { useFormStatus } from "react-dom";
import { Button, type ButtonProps } from "./button";

/**
 * A submit button for a form with a Server Action. It disables itself
 * while the action runs, so a slow connection cannot submit twice.
 */
export const SubmitButton = ({ children, disabled, ...props }: Omit<ButtonProps, "type">) => {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending || disabled} aria-busy={pending} {...props}>
      {children}
    </Button>
  );
};

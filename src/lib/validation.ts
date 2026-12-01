import { z } from "zod";

/**
 * Reduces a Zod error to the first message of each field, in the shape an
 * `ActionState` carries back to its form.
 */
export const toFieldErrors = <Field extends string>(
  error: z.ZodError,
): Partial<Record<Field, string>> => {
  const fieldErrors: Partial<Record<Field, string>> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === "string" && !(field in fieldErrors)) {
      fieldErrors[field as Field] = issue.message;
    }
  }
  return fieldErrors;
};

/** Reads a form value as text; a missing or file value becomes "". */
export const textValue = (formData: FormData, name: string): string => {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
};

/**
 * What a form's Server Action reports back to the form.
 * `Field` is the union of that form's input names.
 */
export type ActionState<Field extends string = never> =
  | { status: "idle" }
  | { status: "success" }
  | {
      status: "error";
      /** An error about the form as a whole. */
      message?: string;
      /** Errors about individual inputs. */
      fieldErrors?: Partial<Record<Field, string>>;
      /**
       * What the user typed, so the form can show it again: React clears a
       * form once its action has run. Never put a password in here.
       */
      values?: Partial<Record<Field, string>>;
    };

export const IDLE: ActionState<never> = { status: "idle" };

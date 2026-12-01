/** An error that concerns a whole form rather than one of its fields. */
export const FormMessage = ({ message }: { message?: string }) =>
  message ? (
    <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
      {message}
    </p>
  ) : null;

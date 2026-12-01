"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ar } from "@/i18n/ar";

type ErrorPageProps = {
  error: unknown;
  retry: () => void;
};

const ErrorPage = ({ error, retry }: ErrorPageProps) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto grid min-h-dvh max-w-md place-content-center gap-3 p-6 text-center">
      <h1 className="text-xl font-bold">{ar.errors.title}</h1>
      <p className="text-sm text-muted-foreground">{ar.errors.body}</p>
      <Button variant="primary" onClick={retry} className="justify-self-center">
        {ar.common.retry}
      </Button>
    </main>
  );
};

export default ErrorPage;

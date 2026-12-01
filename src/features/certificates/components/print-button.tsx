"use client";

import { Printer } from "lucide-react";
import { ar } from "@/i18n/ar";

/** Opens the browser's print dialog, from which the certificate saves as PDF. */
export const PrintButton = () => (
  <button
    type="button"
    onClick={() => window.print()}
    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:opacity-90"
  >
    <Printer className="size-4" aria-hidden="true" />
    {ar.certificates.print.printButton}
  </button>
);

import type { ReactNode } from "react";
import { Logo } from "@/components/layout/logo";
import { Card } from "@/components/ui/card";
import { ar } from "@/i18n/ar";

const AuthLayout = ({ children }: { children: ReactNode }) => (
  <main className="mx-auto grid min-h-dvh max-w-md content-center gap-6 p-5">
    <div className="grid justify-items-center gap-1 text-center">
      <Logo className="text-2xl" />
      <p className="text-sm text-muted-foreground">{ar.app.tagline}</p>
    </div>
    <Card className="p-5">{children}</Card>
  </main>
);

export default AuthLayout;

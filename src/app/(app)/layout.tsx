import type { ReactNode } from "react";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Logo } from "@/components/layout/logo";
import { SubmitButton } from "@/components/ui/submit-button";
import { signOut } from "@/features/auth/actions";
import { ar } from "@/i18n/ar";
import { requireMember } from "@/lib/dal/session";

/**
 * The shell around every page of the signed-in app: top bar and bottom
 * navigation. Each page still runs its own access check, because a layout
 * is not re-rendered when the user moves between its pages.
 */
const AppLayout = async ({ children }: { children: ReactNode }) => {
  const profile = await requireMember();

  return (
    <div className="mx-auto min-h-dvh max-w-md">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-card px-4 py-2.5">
        <Logo />
        <form action={signOut}>
          <SubmitButton variant="ghost" size="sm">
            {ar.common.signOut}
          </SubmitButton>
        </form>
      </header>
      <main className="grid gap-4 px-4 pb-24">{children}</main>
      <BottomNav role={profile.role} />
    </div>
  );
};

export default AppLayout;

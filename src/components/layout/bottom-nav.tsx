"use client";

import {
  BookOpen,
  Home,
  ListChecks,
  MessageCircle,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ar } from "@/i18n/ar";
import type { UserRole } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { cn } from "@/lib/utils/cn";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  teen: [
    { href: ROUTES.tasks, label: ar.nav.tasks, icon: ListChecks },
    { href: ROUTES.learn, label: ar.nav.learn, icon: BookOpen },
    { href: ROUTES.companion, label: ar.nav.companion, icon: MessageCircle },
    { href: ROUTES.challenges, label: ar.nav.challenges, icon: Trophy },
    { href: ROUTES.family, label: ar.nav.family, icon: Users },
  ],
  parent: [
    { href: ROUTES.overview, label: ar.nav.overview, icon: Home },
    { href: ROUTES.companion, label: ar.nav.companion, icon: MessageCircle },
    { href: ROUTES.family, label: ar.nav.family, icon: Users },
  ],
};

export const BottomNav = ({ role }: { role: UserRole }) => {
  const pathname = usePathname();

  return (
    <nav
      aria-label={ar.nav.label}
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-card/85 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <ul className="mx-auto flex max-w-md">
        {NAV_ITEMS[role].map(({ href, label, icon: Icon }) => {
          const isCurrent = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={isCurrent ? "page" : undefined}
                className={cn(
                  "flex min-h-14 flex-col items-center justify-center gap-1 pt-2 text-[11px]",
                  isCurrent ? "font-semibold text-primary" : "text-muted-foreground",
                )}
              >
                <span
                  className={cn(
                    "grid h-7 w-10 place-items-center rounded-[10px] transition-colors",
                    isCurrent && "bg-primary-soft",
                  )}
                >
                  <Icon className="size-[20px]" aria-hidden="true" />
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

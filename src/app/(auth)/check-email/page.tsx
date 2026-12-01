import type { Metadata } from "next";
import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { ar } from "@/i18n/ar";
import { ROUTES } from "@/lib/routes";

const t = ar.auth.checkEmail;

export const metadata: Metadata = { title: t.title };

const CheckEmailPage = () => (
  <div className="grid gap-4 text-center">
    <h1 className="text-xl font-bold">{t.title}</h1>
    <p className="text-sm text-muted-foreground">{t.body}</p>
    <Link href={ROUTES.login} className={buttonClasses("secondary")}>
      {t.backToLogin}
    </Link>
  </div>
);

export default CheckEmailPage;

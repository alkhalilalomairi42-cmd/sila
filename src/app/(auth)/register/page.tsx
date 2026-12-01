import type { Metadata } from "next";
import Link from "next/link";
import { RegisterForm } from "@/features/auth/components/register-form";
import { ar } from "@/i18n/ar";
import { ROUTES } from "@/lib/routes";

const t = ar.auth.register;

export const metadata: Metadata = { title: t.title };

const RegisterPage = () => (
  <div className="grid gap-5">
    <h1 className="text-xl font-bold">{t.title}</h1>
    <RegisterForm />
    <p className="text-center text-sm text-muted-foreground">
      {t.haveAccount}{" "}
      <Link href={ROUTES.login} className="font-medium text-primary underline-offset-4 hover:underline">
        {t.loginLink}
      </Link>
    </p>
  </div>
);

export default RegisterPage;

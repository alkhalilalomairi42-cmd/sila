import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/features/auth/components/login-form";
import { ar } from "@/i18n/ar";
import { ROUTES } from "@/lib/routes";

const t = ar.auth;

export const metadata: Metadata = { title: t.login.title };

type LoginPageProps = {
  searchParams: Promise<{ error?: string }>;
};

const LoginPage = async ({ searchParams }: LoginPageProps) => {
  const { error } = await searchParams;
  const initialMessage = error === "confirmation" ? t.errors.confirmationFailed : undefined;

  return (
    <div className="grid gap-5">
      <h1 className="text-xl font-bold">{t.login.title}</h1>
      <LoginForm initialMessage={initialMessage} />
      <p className="text-center text-sm text-muted-foreground">
        {t.login.noAccount}{" "}
        <Link href={ROUTES.register} className="font-medium text-primary underline-offset-4 hover:underline">
          {t.login.registerLink}
        </Link>
      </p>
    </div>
  );
};

export default LoginPage;

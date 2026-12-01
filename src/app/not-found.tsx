import Link from "next/link";
import { buttonClasses } from "@/components/ui/button";
import { ar } from "@/i18n/ar";
import { ROUTES } from "@/lib/routes";

const NotFoundPage = () => (
  <main className="mx-auto grid min-h-dvh max-w-md place-content-center gap-4 p-6 text-center">
    <h1 className="text-xl font-bold">{ar.errors.notFoundTitle}</h1>
    <Link href={ROUTES.home} className={buttonClasses("primary", "md", "justify-self-center")}>
      {ar.errors.notFoundAction}
    </Link>
  </main>
);

export default NotFoundPage;

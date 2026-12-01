import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { PrintButton } from "@/features/certificates/components/print-button";
import { getEarnedCertificate } from "@/features/certificates/queries";
import { ar } from "@/i18n/ar";
import { requireTeen } from "@/lib/dal/session";
import { ROUTES } from "@/lib/routes";
import { formatLongDate } from "@/lib/utils/date";

const t = ar.certificates.print;

export const metadata: Metadata = { title: t.heading };

const CertificatePage = async ({ params }: { params: Promise<{ slug: string }> }) => {
  const { slug } = await params;
  const teen = await requireTeen();
  const certificate = await getEarnedCertificate(slug, teen.id);

  if (!certificate) {
    return (
      <main className="mx-auto grid min-h-dvh max-w-md place-content-center gap-4 p-6 text-center">
        <p className="text-sm text-muted-foreground">{t.notEarned}</p>
        <Link href={ROUTES.learn} className="text-sm font-medium text-primary">
          {t.back}
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto grid max-w-2xl gap-4 p-6">
      <div className="flex items-center justify-between print:hidden">
        <Link href={ROUTES.learn} className="text-sm text-muted-foreground">
          {t.back}
        </Link>
        <PrintButton />
      </div>

      <article className="grid justify-items-center gap-5 rounded-2xl border-4 border-accent/30 bg-card px-6 py-12 text-center">
        <Logo />
        <p className="text-sm font-semibold tracking-wide text-accent">{t.heading}</p>
        <p className="text-sm text-muted-foreground">{t.awardedTo}</p>
        <p className="text-3xl font-bold">{teen.displayName}</p>
        <p className="text-sm text-muted-foreground">{t.forAchievement}</p>
        <div>
          <p className="text-xl font-bold text-primary">{certificate.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{certificate.description}</p>
        </div>
        <div className="mt-4 grid gap-1">
          <p className="text-sm font-medium">{t.issuedBy}</p>
          <p className="text-[13px] text-muted-foreground">{formatLongDate()}</p>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">{t.note}</p>
      </article>
    </main>
  );
};

export default CertificatePage;

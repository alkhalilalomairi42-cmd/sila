import { Award, Lock } from "lucide-react";
import Link from "next/link";
import { ar } from "@/i18n/ar";
import { cn } from "@/lib/utils/cn";
import type { Certificate } from "../logic";

const t = ar.certificates;

type Props = { earned: Certificate[]; all: Certificate[] };

/** The teen's certificates: earned ones open a printable page; others are locked. */
export const CertificateList = ({ earned, all }: Props) => {
  const earnedSlugs = new Set(earned.map((certificate) => certificate.slug));

  return (
    <ul className="grid gap-2">
      {all.map((certificate) => {
        const isEarned = earnedSlugs.has(certificate.slug);
        const inner = (
          <div
            className={cn(
              "flex items-center gap-3 rounded-lg border p-3",
              isEarned ? "border-border bg-card" : "border-dashed border-border text-muted-foreground",
            )}
          >
            {isEarned ? (
              <Award className="size-6 shrink-0 text-accent" aria-hidden="true" />
            ) : (
              <Lock className="size-5 shrink-0" aria-hidden="true" />
            )}
            <div className="flex-1">
              <p className={cn("text-sm", isEarned && "font-semibold")}>{certificate.title}</p>
              <p className="text-[13px] text-muted-foreground">
                {isEarned ? certificate.description : t.locked}
              </p>
            </div>
            {isEarned ? <span className="text-xs font-medium text-primary">{t.view}</span> : null}
          </div>
        );

        return (
          <li key={certificate.slug}>
            {isEarned ? (
              <Link href={`/certificate/${certificate.slug}`}>{inner}</Link>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
};

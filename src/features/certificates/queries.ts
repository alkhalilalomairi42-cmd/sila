import "server-only";

import { getAwarenessLessons } from "@/features/awareness/queries";
import { getPointsTotals } from "@/features/points/queries";
import { CERTIFICATES, earnedCertificates, type Certificate } from "./logic";

export type CertificatesView = {
  earned: Certificate[];
  all: Certificate[];
};

/** Which certificates a teen has earned, from their points and lessons. */
export const getCertificates = async (teenId: string): Promise<CertificatesView> => {
  const [awareness, points] = await Promise.all([getAwarenessLessons(), getPointsTotals()]);

  const awarenessTotal = awareness.status === "ready" ? awareness.lessons.length : 0;
  const awarenessDone =
    awareness.status === "ready"
      ? awareness.lessons.filter((lesson) => lesson.completion !== null).length
      : 0;

  const stats = {
    points: points.get(teenId) ?? 0,
    awarenessDone,
    awarenessTotal,
  };

  return { earned: earnedCertificates(stats), all: CERTIFICATES };
};

/** One earned certificate for the teen, or null if not earned — for the print page. */
export const getEarnedCertificate = async (
  slug: string,
  teenId: string,
): Promise<Certificate | null> => {
  const { earned } = await getCertificates(teenId);
  return earned.find((certificate) => certificate.slug === slug) ?? null;
};

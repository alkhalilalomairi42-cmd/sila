/**
 * Achievement certificates — earned from what a teen has already done, so
 * there is no separate award mechanic to forge: a certificate is simply a
 * view over the points ledger and awareness lessons.
 *
 * These are certificates of achievement from the platform, not an official
 * accreditation.
 */

export type CertificateStats = {
  points: number;
  awarenessDone: number;
  awarenessTotal: number;
};

export type Certificate = {
  slug: string;
  title: string;
  description: string;
  /** Points needed, if this certificate is earned by points. */
  pointsNeeded?: number;
  /** True if this certificate needs every awareness lesson completed. */
  needsAllAwareness?: boolean;
};

export const CERTIFICATES: Certificate[] = [
  { slug: "first-steps", title: "بداية الطريق", description: "أول ٥٠ نقطة — انطلقت!", pointsNeeded: 50 },
  { slug: "persistent", title: "متعلّم مثابر", description: "١٥٠ نقطة — مثابرة رائعة.", pointsNeeded: 150 },
  { slug: "achiever", title: "منجِز", description: "٣٠٠ نقطة — إنجازٌ مميّز.", pointsNeeded: 300 },
  {
    slug: "digital-aware",
    title: "واعٍ رقمياً",
    description: "أتممت كل دروس الوعي الرقمي لفئتك.",
    needsAllAwareness: true,
  },
];

export const isEarned = (certificate: Certificate, stats: CertificateStats): boolean => {
  if (certificate.needsAllAwareness) {
    return stats.awarenessTotal > 0 && stats.awarenessDone >= stats.awarenessTotal;
  }
  if (certificate.pointsNeeded !== undefined) {
    return stats.points >= certificate.pointsNeeded;
  }
  return false;
};

export const earnedCertificates = (stats: CertificateStats): Certificate[] =>
  CERTIFICATES.filter((certificate) => isEarned(certificate, stats));

export const findCertificate = (slug: string): Certificate | undefined =>
  CERTIFICATES.find((certificate) => certificate.slug === slug);

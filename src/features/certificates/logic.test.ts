import { describe, expect, it } from "vitest";
import { CERTIFICATES, earnedCertificates, findCertificate, isEarned } from "./logic";

const slugs = (stats: Parameters<typeof earnedCertificates>[0]) =>
  earnedCertificates(stats).map((certificate) => certificate.slug);

describe("certificate logic", () => {
  it("earns points certificates as the total rises", () => {
    expect(slugs({ points: 0, awarenessDone: 0, awarenessTotal: 3 })).toEqual([]);
    expect(slugs({ points: 50, awarenessDone: 0, awarenessTotal: 3 })).toEqual(["first-steps"]);
    expect(slugs({ points: 300, awarenessDone: 0, awarenessTotal: 3 })).toEqual([
      "first-steps",
      "persistent",
      "achiever",
    ]);
  });

  it("earns the awareness certificate only when every lesson is done", () => {
    const cert = findCertificate("digital-aware")!;
    expect(isEarned(cert, { points: 0, awarenessDone: 2, awarenessTotal: 3 })).toBe(false);
    expect(isEarned(cert, { points: 0, awarenessDone: 3, awarenessTotal: 3 })).toBe(true);
  });

  it("never earns the awareness certificate when there are no lessons", () => {
    const cert = findCertificate("digital-aware")!;
    expect(isEarned(cert, { points: 0, awarenessDone: 0, awarenessTotal: 0 })).toBe(false);
  });

  it("exposes a stable set of certificate slugs", () => {
    expect(CERTIFICATES.map((c) => c.slug)).toEqual([
      "first-steps",
      "persistent",
      "achiever",
      "digital-aware",
    ]);
  });
});

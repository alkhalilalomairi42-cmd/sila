import { describe, expect, it } from "vitest";
import { formatTime, todayInOman } from "./date";

describe("todayInOman", () => {
  it("is already the next day in Oman late in the UTC evening", () => {
    // 21:30 UTC is 01:30 the next day in Muscat (UTC+4).
    expect(todayInOman(new Date("2026-11-29T21:30:00Z"))).toBe("2026-11-30");
  });

  it("matches the UTC date earlier in the day", () => {
    expect(todayInOman(new Date("2026-11-29T10:00:00Z"))).toBe("2026-11-29");
  });
});

describe("formatTime", () => {
  it("drops the seconds Postgres adds", () => {
    expect(formatTime("16:05:00")).toBe("16:05");
  });
});

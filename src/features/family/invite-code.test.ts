import { describe, expect, it } from "vitest";
import { formatInviteCode } from "./invite-code";

describe("formatInviteCode", () => {
  it("splits a ten-character code into two groups", () => {
    expect(formatInviteCode("ABCDE23456")).toBe("ABCDE-23456");
  });

  it("leaves a code of another length untouched", () => {
    expect(formatInviteCode("ABC")).toBe("ABC");
  });
});

/** Shows a ten-character invite code in two groups of five: ABCDE-23456. */
export const formatInviteCode = (code: string): string =>
  code.length === 10 ? `${code.slice(0, 5)}-${code.slice(5)}` : code;

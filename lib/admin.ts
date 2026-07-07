export function isAdminAuthorized(passcode: string | null): boolean {
  const expected = process.env.ADMIN_PASSCODE;
  if (!expected) return false;
  return passcode === expected;
}

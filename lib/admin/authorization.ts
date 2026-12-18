export function normalizeAdminEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isOwnerEmail(
  email: string | null | undefined,
  allowlistedEmail: string | null | undefined,
): boolean {
  if (!email || !allowlistedEmail) {
    return false;
  }
  return normalizeAdminEmail(email) === normalizeAdminEmail(allowlistedEmail);
}

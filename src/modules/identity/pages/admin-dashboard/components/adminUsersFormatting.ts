export function getUserInitials(email: string): string {
  const name =
    email
      .split('@')[0]
      ?.replace(/[._-]+/g, ' ')
      .trim() ?? '';
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toLocaleUpperCase())
    .join('');
}

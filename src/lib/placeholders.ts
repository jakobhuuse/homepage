/** Keys whose value still starts with "TODO", in key order. */
export function findPlaceholders(settings: Record<string, string>): string[] {
  return Object.entries(settings)
    .filter(([, value]) => value.startsWith('TODO'))
    .map(([key]) => key);
}

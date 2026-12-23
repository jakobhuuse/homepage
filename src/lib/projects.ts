export type ProjectType = 'ml' | 'game';

export const PROJECT_TYPES: readonly ProjectType[] = ['ml', 'game'];

export const TYPE_LABELS: Record<ProjectType, string> = {
  ml: 'ML',
  game: 'Game',
};

export const FILTER_LABELS: Record<ProjectType, string> = {
  ml: 'ML',
  game: 'Games',
};

/** "Game · ML" */
export function typeLabel(types: ProjectType[]): string {
  return types.map((t) => TYPE_LABELS[t]).join(' · ');
}

/** The type whose colour a project's entry uses. */
export function primaryType(types: ProjectType[]): ProjectType {
  return types[0];
}

export function visible<T extends { draft: boolean }>(items: T[], includeDrafts: boolean): T[] {
  return includeDrafts ? [...items] : items.filter((item) => !item.draft);
}

export function newestFirst<T extends { date: Date }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function typesPresent(items: { types: ProjectType[] }[]): ProjectType[] {
  const present = new Set(items.flatMap((item) => item.types));
  return PROJECT_TYPES.filter((t) => present.has(t));
}

/** The filter buttons after "All". Each kind appears only when it would narrow the list. */
export function filtersFor(items: { types: ProjectType[]; demo?: string }[]): { id: string; label: string }[] {
  const types = typesPresent(items);
  const filters: { id: string; label: string }[] =
    types.length >= 2 ? types.map((t) => ({ id: t, label: FILTER_LABELS[t] })) : [];
  const demos = items.filter((item) => item.demo).length;
  if (demos > 0 && demos < items.length) filters.push({ id: 'demo', label: 'Demos' });
  return filters;
}

const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' });

/** "Mar 2027". UTC, so a date-only header value never shifts a month. */
export function formatMonth(date: Date): string {
  return monthFormat.format(date);
}

/** Finds the module key for a project's demo component, or fails the build with a clear message. */
export function resolveDemo(available: string[], projectId: string, demo: string): string {
  const key = `/src/content/projects/${projectId}/${demo}`;
  if (!available.includes(key)) {
    throw new Error(
      `Project "${projectId}" sets demo: "${demo}" but src/content/projects/${projectId}/${demo} does not exist`,
    );
  }
  return key;
}

/** Drafts show in `astro dev`, or in a build run with SHOW_DRAFTS=1. */
export function includeDrafts(): boolean {
  const env = (import.meta as { env?: { DEV?: boolean } }).env;
  return env?.DEV === true || process.env.SHOW_DRAFTS === '1';
}

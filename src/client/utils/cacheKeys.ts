export type FilterValue = 'all' | 'completed' | 'incomplete';

export function buildCacheKey(scope: string, filter: string | undefined = 'all', offset?: number, limit?: number) {
  const safeFilter = filter ?? 'all';
  const safeOffset = offset ?? 0;
  const safeLimit = limit ?? 0;
  return `${scope}:filter:${safeFilter}:offset:${safeOffset}:limit:${safeLimit}`;
}

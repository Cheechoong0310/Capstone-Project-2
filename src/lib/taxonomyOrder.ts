/**
 * Orders `derived` so that names present in `storedOrder` come first (in stored
 * order), then any remaining derived names append in their original order.
 * Stored names no longer present are dropped; duplicates are ignored.
 *
 * Kept in its own dependency-free module so it can be unit-tested without
 * pulling in the `server-only` boundary of `catalog.ts`.
 */
export function applyStoredOrder(derived: string[], storedOrder: string[]): string[] {
  const derivedSet = new Set(derived);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const name of storedOrder) {
    if (derivedSet.has(name) && !seen.has(name)) {
      result.push(name);
      seen.add(name);
    }
  }
  for (const name of derived) {
    if (!seen.has(name)) {
      result.push(name);
      seen.add(name);
    }
  }
  return result;
}

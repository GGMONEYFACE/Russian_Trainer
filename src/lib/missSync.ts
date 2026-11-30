import type { StoredMiss } from "@/lib/misses";

/** Guest misses stay in this browser until the account save succeeds. */
export async function syncLocalMisses(deps: {
  load: () => StoredMiss[];
  save: (misses: StoredMiss[]) => Promise<{ ok: boolean }>;
  clear: () => void;
}): Promise<{ cleared: boolean }> {
  const pending = deps.load();
  if (pending.length === 0) return { cleared: false };
  const result = await deps.save(pending);
  if (!result.ok) return { cleared: false };
  deps.clear();
  return { cleared: true };
}

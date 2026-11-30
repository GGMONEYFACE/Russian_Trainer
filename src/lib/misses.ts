const KEY = "russian-trainer-misses-v1";

export type StoredMiss = {
  questionKey: string;
  practiceId: string;
  prompt: string;
  detail: string;
  expected: string;
  given: string;
};

export function loadMisses(): StoredMiss[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as StoredMiss[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function rememberMiss(miss: StoredMiss) {
  const next = loadMisses().filter((item) => item.questionKey !== miss.questionKey);
  next.push(miss);
  localStorage.setItem(KEY, JSON.stringify(next.slice(-80)));
}

export function clearMisses() {
  localStorage.removeItem(KEY);
}

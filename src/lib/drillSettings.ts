export type DrillSettings = {
  showGloss: boolean;
  quickMode: boolean;
  transliterate: boolean;
  acceptYeForYo: boolean;
  ignoreCase: boolean;
  warnMissingSoftSign: boolean;
};

export const defaultDrillSettings: DrillSettings = {
  showGloss: true,
  quickMode: false,
  transliterate: false,
  acceptYeForYo: true,
  ignoreCase: true,
  warnMissingSoftSign: true,
};

const KEY = "russian-trainer-drill-settings-v1";

export function loadDrillSettings(): DrillSettings {
  if (typeof window === "undefined") return defaultDrillSettings;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultDrillSettings;
    return { ...defaultDrillSettings, ...JSON.parse(raw) };
  } catch {
    return defaultDrillSettings;
  }
}

export function saveDrillSettings(settings: DrillSettings) {
  localStorage.setItem(KEY, JSON.stringify(settings));
}

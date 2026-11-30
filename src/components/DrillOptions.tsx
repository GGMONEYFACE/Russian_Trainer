"use client";

import { useEffect, useState } from "react";
import {
  defaultDrillSettings,
  loadDrillSettings,
  saveDrillSettings,
  type DrillSettings,
} from "@/lib/drillSettings";

export function useDrillSettings() {
  const [settings, setSettings] = useState<DrillSettings>(defaultDrillSettings);

  useEffect(() => {
    setSettings(loadDrillSettings());
  }, []);

  function update(patch: Partial<DrillSettings>) {
    setSettings((current) => {
      const next = { ...current, ...patch };
      saveDrillSettings(next);
      return next;
    });
  }

  return { settings, update };
}

const options: { key: keyof DrillSettings; label: string }[] = [
  { key: "showGloss", label: "Show English" },
  { key: "quickMode", label: "Quick mode" },
  { key: "transliterate", label: "Latin keyboard" },
  { key: "acceptYeForYo", label: "Accept е for ё" },
  { key: "ignoreCase", label: "Ignore capitals" },
  { key: "warnMissingSoftSign", label: "Missing ь is a warning" },
];

export function DrillOptions({
  settings,
  onChange,
}: {
  settings: DrillSettings;
  onChange: (patch: Partial<DrillSettings>) => void;
}) {
  return (
    <fieldset className="drill-options">
      <legend>Practice options</legend>
      {options.map((option) => (
        <label className="toggle" key={option.key}>
          <input
            type="checkbox"
            checked={settings[option.key]}
            onChange={(event) => onChange({ [option.key]: event.target.checked })}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

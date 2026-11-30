"use client";

import { useEffect } from "react";
import { syncMisses } from "@/app/actions/progress";
import { clearMisses, loadMisses } from "@/lib/misses";

/** After sign-in, copy this browser's guest misses into the account. */
export function MissSync() {
  useEffect(() => {
    const pending = loadMisses();
    if (pending.length === 0) return;
    void syncMisses(pending).then((result) => {
      if (result.ok) clearMisses();
    });
  }, []);

  return null;
}

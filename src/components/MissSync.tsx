"use client";

import { useEffect } from "react";
import { syncMisses } from "@/app/actions/progress";
import { clearMisses, loadMisses } from "@/lib/misses";
import { syncLocalMisses } from "@/lib/missSync";

/** After sign-in, copy this browser's guest misses into the account. */
export function MissSync() {
  useEffect(() => {
    void syncLocalMisses({
      load: loadMisses,
      save: syncMisses,
      clear: clearMisses,
    });
  }, []);

  return null;
}

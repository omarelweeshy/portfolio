"use client";
import { useSyncExternalStore } from "react";
import { motionStore } from "@/lib/motion";

/** Stops or starts clips and the moving background, for anyone who finds them distracting. */
export default function MotionToggle() {
  const on = useSyncExternalStore(motionStore.subscribe, motionStore.get, () => true);
  return (
    <button type="button" className="motion-toggle" aria-pressed={!on} onClick={() => motionStore.set(!on)}>
      {on ? "Pause motion" : "Play motion"}
    </button>
  );
}

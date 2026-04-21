'use client'

import { memo } from "react";
import { StabilityLevel, useDeviceMotion } from "@/hooks/useDeviceMotion";

const STABILITY_CONFIG: Record<StabilityLevel, { color: string; label: string; ring: string }> = {
  unstable: {
    color: "#ef4444",
    label: "Hold steady...",
    ring: "border-red-500",
  },
  moderate: {
    color: "#f59e0b",
    label: "Almost there...",
    ring: "border-amber-500",
  },
  stable: {
    color: "#22c55e",
    label: "Perfect! Hold still",
    ring: "border-green-500",
  },
};

type Props = {
  angle: "Front" | "Left" | "Right" | "Upper" | "Lower";
};

export const GuidanceOverlay = memo(function GuidanceOverlay({ angle }: Props) {
  const { stability } = useDeviceMotion();
  const config = STABILITY_CONFIG[stability];

  return (
    <div className="absolute inset-0 z-10 flex pointer-events-none flex-col items-center justify-center">
      <div
        className={`relative flex aspect-square w-[70vw] max-w-[320px] items-center justify-center rounded-full border-4 transition-colors duration-300 ${config.ring}`}
        style={{ boxShadow: "0 0 0 9999px rgba(0,0,0,0.45)" }}
      >
        <div
          className="absolute inset-4 rounded-full border-2 border-dashed opacity-40"
          style={{ borderColor: config.color }}
        />
        <span className="text-sm font-semibold uppercase tracking-widest text-white opacity-80">{angle}</span>
      </div>

      <div
        className="mt-6 rounded-full px-4 py-1.5 text-xs font-semibold text-white transition-all duration-300"
        style={{ backgroundColor: `${config.color}cc` }}
      >
        {config.label}
      </div>

      <p className="absolute top-6 text-xs tracking-wide text-white opacity-70">
        Align your {angle.toLowerCase()} teeth inside the circle
      </p>
    </div>
  );
});

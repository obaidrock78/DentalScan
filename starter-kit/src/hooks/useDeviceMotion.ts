'use client'

import { useCallback, useEffect, useState } from "react";

export type StabilityLevel = "unstable" | "moderate" | "stable";

export function useDeviceMotion() {
  const [stability, setStability] = useState<StabilityLevel>("unstable");
  const [acceleration, setAcceleration] = useState(0);

  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity;
    if (!acc) return;

    const magnitude = Math.sqrt((acc.x ?? 0) ** 2 + (acc.y ?? 0) ** 2 + (acc.z ?? 0) ** 2);
    const deviation = Math.abs(magnitude - 9.8);
    setAcceleration(deviation);

    if (deviation < 0.3) {
      setStability("stable");
    } else if (deviation < 1.0) {
      setStability("moderate");
    } else {
      setStability("unstable");
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    if ("DeviceMotionEvent" in window) {
      window.addEventListener("devicemotion", handleMotion);
      return () => window.removeEventListener("devicemotion", handleMotion);
    }

    setStability("stable");
  }, [handleMotion]);

  return { stability, acceleration };
}

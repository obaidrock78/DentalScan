"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GuidanceOverlay } from "@/components/scan/GuidanceOverlay";
import { UploadAnalysisModal, type AnalysisPhase } from "@/components/demo/UploadAnalysisModal";
import type { PersonalInfo } from "@/components/demo/PersonalInfoStep";

const SCAN_ANGLES = ["Front", "Left", "Right", "Upper", "Lower"] as const;
type Angle = (typeof SCAN_ANGLES)[number];

type Props = {
  patient: PersonalInfo;
  onBack: () => void;
};

export function ScanCaptureStep({ patient, onBack }: Props) {
  const router = useRouter();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [currentAngleIndex, setCurrentAngleIndex] = useState(0);
  const [captured, setCaptured] = useState<Record<string, string>>({});
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [phase, setPhase] = useState<AnalysisPhase>("uploading");
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const currentAngle: Angle = SCAN_ANGLES[currentAngleIndex];

  useEffect(() => {
    let activeStream: MediaStream | null = null;
    async function startCamera() {
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        });
        activeStream = mediaStream;
        setStream(mediaStream);
        if (videoRef.current) videoRef.current.srcObject = mediaStream;
      } catch (err) {
        console.error("Camera access denied:", err);
        setError("Camera access is required for this step.");
      }
    }
    startCamera();
    return () => {
      activeStream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const runUploadWithModal = useCallback(
    async (angles: Record<string, string>) => {
      setError(null);
      setModalOpen(true);
      setPhase("uploading");
      setProgress(8);

      const tick = setInterval(() => {
        setProgress((p) => (p < 38 ? p + 3 : p));
      }, 150);

      try {
        const res = await fetch("/api/scan/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            angles,
            patient: {
              fullName: patient.fullName,
              email: patient.email,
              phone: patient.phone,
              dateOfBirth: patient.dateOfBirth,
            },
          }),
        });

        clearInterval(tick);

        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          const base =
            typeof data.error === "string" ? data.error : "Upload failed";
          const hint =
            typeof data.hint === "string" ? ` ${data.hint}` : "";
          throw new Error(base + hint);
        }

        if (!data.scanId) throw new Error("Invalid server response");

        setProgress(42);
        setPhase("analyzing");
        await new Promise((r) => setTimeout(r, 700));
        setProgress(68);
        await new Promise((r) => setTimeout(r, 650));

        setPhase("results");
        setProgress(88);
        await new Promise((r) => setTimeout(r, 500));
        setProgress(100);
        await new Promise((r) => setTimeout(r, 350));

        stream?.getTracks().forEach((t) => t.stop());
        setModalOpen(false);
        router.push(`/results/${data.scanId}`);
      } catch (e) {
        clearInterval(tick);
        setModalOpen(false);
        setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      }
    },
    [patient, router, stream]
  );

  const captureFrame = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    const maxSide = 1280;
    const scale = Math.min(1, maxSide / Math.max(vw, vh));
    const cw = Math.round(vw * scale);
    const ch = Math.round(vh * scale);
    const canvas = document.createElement("canvas");
    canvas.width = cw;
    canvas.height = ch;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, cw, ch);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
    const updated = { ...captured, [currentAngle]: dataUrl };
    setCaptured(updated);

    if (currentAngleIndex < SCAN_ANGLES.length - 1) {
      setCurrentAngleIndex((prev) => prev + 1);
      return;
    }
    void runUploadWithModal(updated);
  };

  return (
    <>
      <UploadAnalysisModal open={modalOpen} phase={phase} progress={progress} />

      <div className="overflow-hidden rounded-2xl border border-slate-800 bg-black shadow-xl">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3 text-white">
          <button
            type="button"
            onClick={() => {
              if (modalOpen) return;
              stream?.getTracks().forEach((t) => t.stop());
              onBack();
            }}
            className="text-sm font-medium text-sky-300 hover:text-sky-200"
          >
            ← Back to info
          </button>
          <span className="text-xs text-white/60">Step 2 of 2 · {patient.fullName}</span>
        </div>

        {error && (
          <div className="bg-red-950 px-4 py-2 text-center text-sm text-red-200" role="alert">
            {error}
          </div>
        )}

        <div className="relative aspect-[3/4] max-h-[70vh] w-full max-w-md mx-auto bg-zinc-950 sm:max-h-[min(70vh,640px)]">
          <video ref={videoRef} autoPlay playsInline muted className="absolute inset-0 h-full w-full object-cover" />
          <GuidanceOverlay angle={currentAngle} />
          <div className="absolute left-0 right-0 top-0 z-20 p-3">
            <div className="flex gap-1.5">
              {SCAN_ANGLES.map((angle, i) => (
                <div
                  key={angle}
                  className={`h-1 flex-1 rounded-full transition-colors duration-300 ${
                    i < currentAngleIndex ? "bg-green-400" : i === currentAngleIndex ? "bg-white" : "bg-white/30"
                  }`}
                />
              ))}
            </div>
            <p className="mt-2 text-center text-xs text-white/70">
              {currentAngleIndex + 1} of {SCAN_ANGLES.length} · {currentAngle}
            </p>
          </div>
          <div className="absolute bottom-6 left-0 right-0 z-20 flex justify-center">
            <button
              type="button"
              onClick={captureFrame}
              disabled={modalOpen}
              className="h-16 w-16 rounded-full border-4 border-gray-300 bg-white shadow-xl transition-transform hover:scale-95 active:scale-90 disabled:opacity-50 sm:h-20 sm:w-20"
              aria-label={`Capture ${currentAngle} view`}
            />
          </div>
        </div>
      </div>

      <p className="mt-4 text-center text-sm text-slate-600">Capture each angle when the guide is green and steady.</p>
    </>
  );
}

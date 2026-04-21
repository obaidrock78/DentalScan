"use client";

import { useEffect, useState } from "react";

export type AnalysisPhase = "uploading" | "analyzing" | "results";

type Props = {
  open: boolean;
  phase: AnalysisPhase;
  progress: number;
};

const phaseCopy: Record<
  AnalysisPhase,
  { title: string; subtitle: string; highlight: 0 | 1 | 2 }
> = {
  uploading: {
    title: "Uploading images...",
    subtitle: "Please keep this page open while we securely upload your images.",
    highlight: 0,
  },
  analyzing: {
    title: "Analyzing images...",
    subtitle: "Our AI is reviewing your scan. This usually takes a few seconds.",
    highlight: 1,
  },
  results: {
    title: "Loading results...",
    subtitle: "Almost done. Preparing your results page.",
    highlight: 2,
  },
};

export function UploadAnalysisModal({ open, phase, progress }: Props) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    if (open) setMounted(true);
  }, [open]);

  if (!open && !mounted) return null;

  const copy = phaseCopy[phase];
  const labels = ["Uploading images", "AI analysis", "Loading results"] as const;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-sm">
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-200/80"
        role="dialog"
        aria-modal="true"
        aria-labelledby="upload-modal-title"
      >
        <div className="bg-sky-500 px-5 py-4 text-white">
          <div className="flex items-start gap-3">
            <div
              className="mt-0.5 h-5 w-5 shrink-0 animate-spin rounded-full border-2 border-white/40 border-t-white"
              aria-hidden
            />
            <div>
              <h2 id="upload-modal-title" className="text-base font-bold">
                {copy.title}
              </h2>
              <p className="mt-1 text-xs text-white/90">{copy.subtitle}</p>
            </div>
          </div>
        </div>
        <div className="px-5 py-5">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-sky-500 transition-[width] duration-300 ease-out"
              style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
            />
          </div>
          <p className="mt-4 text-center text-xs text-slate-500">
            {labels.map((label, i) => (
              <span key={label}>
                <span className={copy.highlight === i ? "font-semibold text-sky-600" : ""}>{label}</span>
                {i < labels.length - 1 && <span className="mx-1 text-slate-400">→</span>}
              </span>
            ))}
          </p>
          <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-center text-[11px] leading-relaxed text-slate-600">
            This is a demo and not a medical diagnosis. Always consult a licensed dentist for confirmation.
          </div>
        </div>
      </div>
    </div>
  );
}

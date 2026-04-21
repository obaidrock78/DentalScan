"use client";

import { ReactNode } from "react";

type Props = {
  currentStep: 1 | 2;
  children: ReactNode;
};

export function ScanWizardLayout({ currentStep, children }: Props) {
  const step1Active = currentStep === 1;
  const progressPct = currentStep === 1 ? 50 : 100;

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 to-slate-100 text-slate-900">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500 text-xs font-bold text-white shadow-sm">
              DS
            </div>
            <span className="font-semibold text-slate-800">DentalScan – Live Demo</span>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">
              Not for medical use
            </span>
          </div>
          <span className="text-xs font-medium text-slate-500">Step {currentStep}/2</span>
        </div>
        <div className="mx-auto max-w-3xl px-4 pb-4 sm:px-6">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-sky-500 transition-all duration-500 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="mt-3 flex gap-3">
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                step1Active ? "bg-sky-500 text-white" : "border border-slate-200 bg-white text-slate-500"
              }`}
            >
              <span className="opacity-80">1</span> Info
            </div>
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                !step1Active ? "bg-sky-500 text-white" : "border border-slate-200 bg-white text-slate-500"
              }`}
            >
              <span className="opacity-80">2</span> Images
            </div>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">{children}</div>
    </div>
  );
}

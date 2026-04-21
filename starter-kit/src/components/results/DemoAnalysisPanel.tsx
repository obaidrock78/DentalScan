"use client";

import type { DemoAnalysis } from "@/lib/demo-analysis";

type Props = {
  analysis: DemoAnalysis;
  onTalkToDentist: () => void;
};

const accent = "bg-[#40C4FF]";
const accentText = "text-[#0891c2]";

export function DemoAnalysisPanel({ analysis, onTalkToDentist }: Props) {
  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-28">
      <section className="overflow-hidden rounded-2xl border border-sky-100 bg-sky-50/80 shadow-sm">
        <div className="px-4 py-3 sm:px-5">
          <h3 className="text-sm font-semibold text-slate-800">Recommended next steps</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
            {analysis.recommendations.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
        <div className="border-t border-sky-100/80 bg-white/60 px-4 py-3 sm:px-5">
          <p className="text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">Important:</span> This is a demo and not a medical
            diagnosis. Always consult a licensed dentist for confirmation.
          </p>
        </div>
      </section>

      <button
        type="button"
        onClick={onTalkToDentist}
        className={`w-full rounded-xl ${accent} py-3.5 text-sm font-semibold text-white shadow-md transition hover:brightness-105 active:scale-[0.99]`}
      >
        Talk to a Dentist
      </button>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
        <div className={`${accent} flex items-start gap-3 px-4 py-4 text-white sm:px-5`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/20 ring-2 ring-white/40">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <div>
            <h2 className="text-lg font-bold leading-tight">Your demo results</h2>
            <p className="mt-1 text-xs text-white/90">
              Here&apos;s a simple summary based on your photos. (Model: {analysis.modelVersion})
            </p>
          </div>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {analysis.majorFindings.map((finding) => (
            <div
              key={finding.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-bold text-slate-900">{finding.title}</h3>
                <span className={`shrink-0 text-xs font-medium ${accentText}`}>
                  {finding.confidence}% confidence
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{finding.description}</p>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className={`h-full rounded-full ${accent} transition-all duration-500`}
                  style={{ width: `${finding.confidence}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-slate-700">
                <span className="font-semibold text-slate-900">Next step:</span> {finding.nextStep}
              </p>
            </div>
          ))}

          <div className="rounded-xl border border-dashed border-slate-200 bg-white px-4 py-3">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-slate-500">Other possible findings</h4>
            <ul className="mt-2 divide-y divide-slate-100">
              {analysis.minorFindings.map((row) => (
                <li key={row.label} className="flex items-center justify-between py-2 text-sm first:pt-0 last:pb-0">
                  <span className="text-slate-700">{row.label}</span>
                  <span className="text-xs font-medium tabular-nums text-slate-500">{row.confidence}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

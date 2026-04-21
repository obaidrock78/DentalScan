"use client";

import { useState } from "react";
import { DemoAnalysisPanel } from "@/components/results/DemoAnalysisPanel";
import { MessageSidebar } from "@/components/messaging/MessageSidebar";
import type { DemoAnalysis } from "@/lib/demo-analysis";

type Props = {
  patientName: string;
  scanDateIso: string;
  angles: Record<string, string>;
  analysis: DemoAnalysis;
  threadId: string | null;
  patientId: string;
  clinicName: string;
};

export function ResultsView({
  patientName,
  scanDateIso,
  angles,
  analysis,
  threadId,
  patientId,
  clinicName,
}: Props) {
  const [chatOpenSignal, setChatOpenSignal] = useState(0);
  const scanDate = new Date(scanDateIso).toLocaleDateString();

  return (
    <main className="min-h-screen bg-slate-100 pb-8 text-slate-900">
      <div className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
        <header className="mb-6">
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">Scan results</h1>
          <p className="mt-1 text-sm text-slate-500">
            {patientName} · {scanDate}
          </p>
        </header>

        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <h2 className="mb-3 text-sm font-semibold text-slate-800">Your photos</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {Object.entries(angles).map(([angle, imageUrl]) => (
              <div
                key={angle}
                className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50 shadow-sm"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl} alt={`${angle} view`} className="aspect-square w-full object-cover" />
                <p className="py-1.5 text-center text-[10px] font-medium uppercase tracking-wide text-slate-500">
                  {angle}
                </p>
              </div>
            ))}
          </div>
        </section>

        <DemoAnalysisPanel
          analysis={analysis}
          onTalkToDentist={() => {
            if (threadId) setChatOpenSignal((n) => n + 1);
          }}
        />
      </div>

      {threadId && (
        <MessageSidebar
          threadId={threadId}
          currentUserId={patientId}
          currentUserType="PATIENT"
          clinicName={clinicName}
          openSignal={chatOpenSignal}
        />
      )}
    </main>
  );
}

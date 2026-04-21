import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getDemoAnalysis } from "@/lib/demo-analysis";
import { ResultsView } from "@/components/results/ResultsView";

type Props = {
  params: { scanId: string };
};

export default async function ResultsPage({ params }: Props) {
  const scan = await prisma.scan.findUnique({
    where: { id: params.scanId },
    include: {
      patient: true,
      thread: true,
    },
  });

  if (!scan) notFound();

  const angles = (() => {
    try {
      return JSON.parse(scan.angles) as Record<string, string>;
    } catch {
      return {};
    }
  })();

  const analysis = getDemoAnalysis();

  return (
    <ResultsView
      patientName={scan.patient.name}
      scanDateIso={scan.createdAt.toISOString()}
      angles={angles}
      analysis={analysis}
      threadId={scan.thread?.id ?? null}
      patientId={scan.patientId}
      clinicName="DentalScan Clinic"
    />
  );
}

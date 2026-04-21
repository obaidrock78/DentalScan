/** Demo-only “AI” payload shown after scan submit (not real medical inference). */

export type MajorFinding = {
  id: string;
  title: string;
  confidence: number;
  description: string;
  nextStep: string;
};

export type MinorFinding = {
  label: string;
  confidence: number;
};

export type DemoAnalysis = {
  modelVersion: string;
  recommendations: string[];
  majorFindings: MajorFinding[];
  minorFindings: MinorFinding[];
};

export const DEMO_MODEL_VERSION = "ds-v0.1.0";

export function getDemoAnalysis(): DemoAnalysis {
  return {
    modelVersion: DEMO_MODEL_VERSION,
    recommendations: [
      "Monitor mouth ulcers; consult a dentist if they persist beyond 2 weeks.",
      "Schedule a routine check-up within the next 3–6 months.",
    ],
    majorFindings: [
      {
        id: "1",
        title: "Possible Mouth Ulcer",
        confidence: 99,
        description:
          "A small lesion consistent with a minor ulcer was noted in the soft tissue area visible in your photos.",
        nextStep: "If it does not improve in 10–14 days, book an in-person exam.",
      },
      {
        id: "2",
        title: "Possible gum inflammation",
        confidence: 51,
        description:
          "Some views suggest mild redness along the gum line; lighting and angle can affect this signal.",
        nextStep: "Improve brushing along the gumline and discuss with a hygienist at your next visit.",
      },
    ],
    minorFindings: [
      { label: "Possible Cavities", confidence: 49 },
      { label: "Possible Missing Tooth", confidence: 2 },
      { label: "Possible staining", confidence: 0 },
    ],
  };
}

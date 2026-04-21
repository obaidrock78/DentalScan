"use client";

import { useState } from "react";
import { ScanWizardLayout } from "@/components/demo/ScanWizardLayout";
import { PersonalInfoStep, type PersonalInfo } from "@/components/demo/PersonalInfoStep";
import { ScanCaptureStep } from "@/components/demo/ScanCaptureStep";

export default function ScanPage() {
  const [step, setStep] = useState<1 | 2>(1);
  const [patient, setPatient] = useState<PersonalInfo | null>(null);

  return (
    <ScanWizardLayout currentStep={step}>
      {step === 1 ? (
        <PersonalInfoStep
          onContinue={(data) => {
            setPatient(data);
            setStep(2);
          }}
        />
      ) : patient ? (
        <ScanCaptureStep
          patient={patient}
          onBack={() => {
            setStep(1);
          }}
        />
      ) : null}
    </ScanWizardLayout>
  );
}

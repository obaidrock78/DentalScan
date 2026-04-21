"use client";

import { useMemo, useState } from "react";
import { AlertCircle } from "lucide-react";
import { isAtLeastMinAge, MIN_AGE_YEARS, parseISODate } from "@/lib/patient-validation";

export type PersonalInfo = {
  fullName: string;
  phone: string;
  email: string;
  dateOfBirth: string;
};

type Props = {
  initial?: Partial<PersonalInfo>;
  onContinue: (data: PersonalInfo) => void;
  onBack?: () => void;
};

const empty: PersonalInfo = {
  fullName: "",
  phone: "",
  email: "",
  dateOfBirth: "",
};

export function PersonalInfoStep({ initial, onContinue, onBack }: Props) {
  const [form, setForm] = useState<PersonalInfo>({ ...empty, ...initial });
  const [touched, setTouched] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [validating, setValidating] = useState(false);

  const emailValid = useMemo(() => {
    if (!form.email.trim()) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim());
  }, [form.email]);

  const ageError = useMemo(() => {
    if (!form.dateOfBirth) return null;
    const parsed = parseISODate(form.dateOfBirth);
    if (!parsed) return "Please enter a valid date of birth.";
    if (!isAtLeastMinAge(form.dateOfBirth)) {
      return `You must be at least ${MIN_AGE_YEARS} years old to use this service`;
    }
    return null;
  }, [form.dateOfBirth]);

  const fieldErrors = useMemo(() => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = "Full name is required.";
    if (!form.phone.trim()) e.phone = "Phone is required.";
    if (!form.email.trim()) e.email = "Email is required.";
    else if (!emailValid) e.email = "Enter a valid email address.";
    if (!form.dateOfBirth) e.dateOfBirth = "Date of birth is required.";
    else if (ageError) e.dateOfBirth = ageError;
    return e;
  }, [form, emailValid, ageError]);

  const showAgeBanner = touched && form.dateOfBirth && ageError;

  const canContinue =
    form.fullName.trim() &&
    form.phone.trim() &&
    emailValid &&
    form.dateOfBirth &&
    !ageError &&
    !fieldErrors.dateOfBirth;

  const handleContinue = async () => {
    setTouched(true);
    setServerError(null);
    if (!canContinue) return;
    const payload = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim().toLowerCase(),
      dateOfBirth: form.dateOfBirth,
    };
    setValidating(true);
    try {
      const res = await fetch("/api/patient/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(typeof data.error === "string" ? data.error : "Validation failed. Please check your details.");
        return;
      }
      onContinue(payload);
    } catch {
      setServerError("Could not reach the server. Check your connection and try again.");
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-lg shadow-slate-200/50 sm:p-8">
      <h2 className="text-xl font-bold text-slate-900">Personal info</h2>
      <p className="mt-1 text-sm text-slate-600">
        Verify your details, enter your date of birth, then continue to take your sample photos.
      </p>

      {(showAgeBanner || serverError) && (
        <div
          className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span>{serverError ?? ageError}</span>
        </div>
      )}

      <div className="mt-6 space-y-4">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
            Full name
          </label>
          <input
            id="fullName"
            type="text"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-sky-500 focus:border-sky-500 focus:ring-2"
          />
          {touched && fieldErrors.fullName && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.fullName}</p>
          )}
        </div>
        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
            Phone
          </label>
          <input
            id="phone"
            type="tel"
            autoComplete="tel"
            value={form.phone}
            onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-sky-500 focus:border-sky-500 focus:ring-2"
          />
          {touched && fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-sky-500 focus:border-sky-500 focus:ring-2"
          />
          {touched && fieldErrors.email && <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>}
        </div>
        <div>
          <label htmlFor="dob" className="block text-sm font-medium text-slate-700">
            Date of Birth <span className="text-red-500">*</span>
          </label>
          <input
            id="dob"
            type="date"
            value={form.dateOfBirth}
            onChange={(e) => setForm((f) => ({ ...f, dateOfBirth: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none ring-sky-500 focus:border-sky-500 focus:ring-2"
          />
          <p className="mt-1 text-xs text-slate-500">You must be at least {MIN_AGE_YEARS} years old.</p>
          {touched && fieldErrors.dateOfBirth && !showAgeBanner && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.dateOfBirth}</p>
          )}
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-center text-sm text-slate-500 sm:text-left">Step 1 of 2</span>
        <div className="flex gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:flex-none"
            >
              Back
            </button>
          )}
          <button
            type="button"
            onClick={() => void handleContinue()}
            disabled={validating}
            className="flex-1 rounded-lg bg-sky-500 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-sky-600 disabled:opacity-60 sm:flex-none"
          >
            {validating ? "Checking…" : "Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Minimum age to use the demo service */
export const MIN_AGE_YEARS = 14;

export function parseISODate(value: string): Date | null {
  if (!value || typeof value !== "string") return null;
  const d = new Date(value + "T12:00:00");
  return Number.isNaN(d.getTime()) ? null : d;
}

export function getAgeYears(birthDate: Date, reference: Date = new Date()): number {
  let age = reference.getFullYear() - birthDate.getFullYear();
  const m = reference.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && reference.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

export function isAtLeastMinAge(birthDateIso: string, minYears: number = MIN_AGE_YEARS): boolean {
  const birth = parseISODate(birthDateIso);
  if (!birth) return false;
  return getAgeYears(birth) >= minYears;
}

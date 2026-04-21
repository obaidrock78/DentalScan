import { NextRequest, NextResponse } from "next/server";
import { isAtLeastMinAge, MIN_AGE_YEARS } from "@/lib/patient-validation";

/** Server-side check before step 2 (optional; upload also validates). */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fullName, email, phone, dateOfBirth } = body as Record<string, string>;

    if (!fullName?.trim() || !email?.trim() || !phone?.trim() || !dateOfBirth) {
      return NextResponse.json(
        { ok: false, error: "fullName, email, phone, and dateOfBirth are required" },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return NextResponse.json({ ok: false, error: "Invalid email address" }, { status: 400 });
    }

    if (!isAtLeastMinAge(dateOfBirth)) {
      return NextResponse.json(
        { ok: false, error: `You must be at least ${MIN_AGE_YEARS} years old to use this service` },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }
}

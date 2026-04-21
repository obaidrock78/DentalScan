import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dispatchScanCompletedNotification } from "@/lib/notifications";
import { isAtLeastMinAge, MIN_AGE_YEARS } from "@/lib/patient-validation";

/** Reject oversized angle blobs (SQLite + memory); tune if you store files elsewhere. */
const MAX_ANGLES_JSON_BYTES = 12 * 1024 * 1024;

type PatientPayload = {
  fullName?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
};

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      {
        error: "Invalid JSON body",
        hint:
          "On Windows, huge --data-raw in curl often hits the shell command-line length limit (~8k in CMD); the body is truncated and JSON breaks. Put the JSON in a file and use: curl -H \"Content-Type: application/json\" --data-binary @payload.json http://localhost:3000/api/scan/upload",
      },
      { status: 400 }
    );
  }

  try {
    const { patientId, angles, patient: patientBody } = body as {
      patientId?: string;
      angles?: Record<string, string>;
      patient?: PatientPayload;
    };

    if (!angles || typeof angles !== "object") {
      return NextResponse.json({ error: "angles object is required" }, { status: 400 });
    }

    let anglesJson: string;
    try {
      anglesJson = JSON.stringify(angles);
    } catch {
      return NextResponse.json({ error: "angles could not be serialized" }, { status: 400 });
    }

    if (anglesJson.length > MAX_ANGLES_JSON_BYTES) {
      return NextResponse.json(
        {
          error: "Payload too large",
          hint: `angles JSON exceeds ${MAX_ANGLES_JSON_BYTES / (1024 * 1024)}MB. Resize or compress images before upload.`,
          maxBytes: MAX_ANGLES_JSON_BYTES,
        },
        { status: 413 }
      );
    }

    const patientInput = patientBody as PatientPayload | undefined;
    const hasFullPatient =
      patientInput?.fullName?.trim() &&
      patientInput?.email?.trim() &&
      patientInput?.phone?.trim() &&
      patientInput?.dateOfBirth;

    if (!hasFullPatient && !patientId) {
      return NextResponse.json(
        { error: "Provide patient details (fullName, email, phone, dateOfBirth) or patientId" },
        { status: 400 }
      );
    }

    if (hasFullPatient && patientInput.dateOfBirth) {
      if (!isAtLeastMinAge(patientInput.dateOfBirth)) {
        return NextResponse.json(
          { error: `You must be at least ${MIN_AGE_YEARS} years old to use this service` },
          { status: 400 }
        );
      }
    }

    const result = await prisma.$transaction(async (tx) => {
      let patient;

      if (hasFullPatient) {
        const email = patientInput.email!.trim().toLowerCase();
        patient = await tx.patient.upsert({
          where: { email },
          update: {
            name: patientInput.fullName!.trim(),
            phone: patientInput.phone!.trim(),
            birthDate: patientInput.dateOfBirth!,
          },
          create: {
            email,
            name: patientInput.fullName!.trim(),
            phone: patientInput.phone!.trim(),
            birthDate: patientInput.dateOfBirth!,
          },
        });
      } else {
        patient = await tx.patient.upsert({
          where: { id: patientId! },
          update: {},
          create: {
            id: patientId!,
            name: "Demo Patient",
            email: `${patientId}@demo-patient.local`,
          },
        });
      }

      const dentist =
        (await tx.dentist.findFirst()) ??
        (await tx.dentist.create({
          data: {
            name: "Dr. Sarah Smith",
            clinicName: "DentalScan Clinic",
            email: "clinic@dentalscan.local",
          },
        }));

      const scan = await tx.scan.create({
        data: {
          patientId: patient.id,
          angles: anglesJson,
          status: "COMPLETED",
        },
        include: { patient: true },
      });

      const notification = await tx.notification.create({
        data: {
          dentistId: dentist.id,
          scanId: scan.id,
          type: "SCAN_COMPLETED",
          isRead: false,
        },
      });

      const thread = await tx.thread.create({
        data: {
          scanId: scan.id,
          patientId: patient.id,
          dentistId: dentist.id,
        },
      });

      return { scan, notification, dentist, thread };
    });

    dispatchScanCompletedNotification({
      dentistEmail: result.dentist.email,
      dentistName: result.dentist.name,
      patientName: result.scan.patient.name,
      scanId: result.scan.id,
      clinicName: result.dentist.clinicName,
    }).catch((error) => {
      console.error("[Notification dispatch failed]", error);
    });

    return NextResponse.json(
      {
        success: true,
        scanId: result.scan.id,
        notificationId: result.notification.id,
        threadId: result.thread.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Scan Upload Error]", error);
    const message = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json(
      {
        error: "Internal server error",
        ...(process.env.NODE_ENV !== "production" ? { details: message } : {}),
      },
      { status: 500 }
    );
  }
}

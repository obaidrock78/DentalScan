import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { scanId, status } = body;

    if (status === "completed" && scanId) {
      const scan = await prisma.scan.findUnique({
        where: { id: scanId },
        include: { thread: true },
      });

      if (!scan) {
        return NextResponse.json({ error: "Scan not found" }, { status: 404 });
      }

      const dentist =
        (await prisma.dentist.findFirst()) ??
        (await prisma.dentist.create({
          data: {
            name: "Dr. Sarah Smith",
            clinicName: "DentalScan Clinic",
            email: "clinic@dentalscan.local",
          },
        }));

      const notification = await prisma.notification.upsert({
        where: { scanId },
        create: {
          scanId,
          dentistId: dentist.id,
          type: "SCAN_COMPLETED",
          isRead: false,
        },
        update: {
          isRead: false,
          readAt: null,
        },
      });

      return NextResponse.json({ ok: true, notificationId: notification.id });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Notification API Error:", err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

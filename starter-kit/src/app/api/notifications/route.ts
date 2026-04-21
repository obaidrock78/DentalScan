import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const dentistId = searchParams.get("dentistId");

  if (!dentistId) {
    return NextResponse.json({ error: "dentistId required" }, { status: 400 });
  }

  const notifications = await prisma.notification.findMany({
    where: { dentistId },
    include: { scan: { include: { patient: true } } },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ notifications });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const { notificationId } = body;

  if (!notificationId) {
    return NextResponse.json({ error: "notificationId required" }, { status: 400 });
  }

  const updated = await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true, readAt: new Date() },
  });

  return NextResponse.json({ notification: updated });
}

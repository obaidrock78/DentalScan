export type NotificationPayload = {
  dentistEmail: string;
  dentistName: string;
  patientName: string;
  scanId: string;
  clinicName: string;
};

export async function dispatchScanCompletedNotification(
  payload: NotificationPayload
): Promise<{ success: boolean; channel: string }> {
  console.log("[NOTIFICATION STUB] Scan completed alert dispatched:", {
    to: payload.dentistEmail,
    message: `New scan from ${payload.patientName} is ready for review. Scan ID: ${payload.scanId}`,
    clinicName: payload.clinicName,
    dentistName: payload.dentistName,
  });

  await new Promise((resolve) => setTimeout(resolve, 50));
  return { success: true, channel: "stub" };
}

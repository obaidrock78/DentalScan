import { NextRequest } from "next/server";
import { GET as getMessages, POST as postMessage } from "@/app/api/messages/route";

export async function GET(req: NextRequest) {
  return getMessages(req);
}

export async function POST(req: NextRequest) {
  return postMessage(req);
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      Allow: "GET, POST, OPTIONS",
    },
  });
}

"use client";

import Link from "next/link";

export default function ScanningFlow() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center bg-black p-6 text-white">
      <div className="rounded-xl border border-white/15 bg-white/5 p-6 text-center">
        <p className="text-sm text-white/80">Updated scan flow now lives on dedicated page.</p>
        <Link href="/scan" className="mt-4 inline-block rounded-full bg-blue-600 px-4 py-2 text-sm font-medium">
          Open Scan Flow
        </Link>
      </div>
    </div>
  );
}

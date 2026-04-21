import Image from "next/image";
import Link from "next/link";

const previewAngles = [
  { src: "/img/left.webp", label: "Left" },
  { src: "/img/right.webp", label: "Right" },
  { src: "/img/center.webp", label: "Center" },
  { src: "/img/upper.webp", label: "Upper" },
  { src: "/img/lower.webp", label: "Lower" },
] as const;

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-sky-50 via-white to-slate-100 text-slate-900">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.45]"
        aria-hidden
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgb(148 163 184 / 0.22) 1px, transparent 0)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col px-4 pb-12 pt-8 sm:px-6 sm:pb-16 sm:pt-10">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-3 sm:mb-12">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500 text-sm font-bold text-white shadow-md shadow-sky-500/25">
              DS
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">DentalScan AI</p>
              <p className="text-xs text-slate-500">Guided 5-angle capture</p>
            </div>
          </div>
          <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-amber-900">
            Demo
          </span>
        </header>

        <div className="flex flex-1 flex-col items-center text-center">
          <h1 className="max-w-2xl text-balance text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
            Clinic-ready scans in five guided angles
          </h1>
          <p className="mt-4 max-w-xl text-pretty text-sm leading-relaxed text-slate-600 sm:text-base">
            Complete a guided scan, notify the clinic, and follow up from results — same calm
            sky-and-white flow as the live demo inside the app.
          </p>

          <div className="mt-10 w-full">
            <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Preview angles
            </p>
            <ul className="mx-auto flex max-w-4xl flex-wrap justify-center gap-3 sm:gap-4">
              {previewAngles.map(({ src, label }) => (
                <li key={src}>
                  <figure className="w-[104px] rounded-2xl border border-sky-100 bg-white/90 p-2 shadow-sm shadow-slate-200/80 ring-1 ring-slate-100/80 backdrop-blur-sm sm:w-[118px]">
                    <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-gradient-to-b from-sky-100 to-sky-50">
                      <Image
                        src={src}
                        alt={`${label} dental view`}
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 104px, 118px"
                        priority={label === "Center"}
                      />
                    </div>
                    <figcaption className="mt-2 text-center text-xs font-semibold text-slate-700">
                      {label}
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-12 flex flex-col items-center gap-3 sm:mt-14">
            <Link
              href="/scan"
              className="inline-flex items-center justify-center rounded-full bg-sky-500 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-sky-500/30 transition hover:bg-sky-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500"
            >
              Start scan
            </Link>
            <p className="max-w-sm text-xs text-slate-500">
              Not for medical diagnosis — engineering demo only.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

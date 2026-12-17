import Link from "next/link";

const MODULES = [
  {
    href: "/tab",
    badge: "Module 1",
    title: "OpenTab LK",
    path: "/tab",
    description:
      "Multi-tenant tournament engine for formats, draws, mobile ballots, standings, and feedback.",
  },
  {
    href: "/hub",
    badge: "Module 2",
    title: "Daily Companion",
    path: "/hub",
    description:
      "Offline debate timer, bullet-point case builder, tournament calendar, and club progress.",
  },
  {
    href: "/vault",
    badge: "Module 3",
    title: "Lanka Matter Vault",
    path: "/vault",
    description:
      "Trilingual motion archive, flashcard briefs, offline coach notes, and policy primers.",
  },
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Phase 0 Foundation
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
          LK Debate Suite
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-700">
          Mobile-first toolkit for Sri Lankan school and university debaters
          across English, Sinhala, and Tamil.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Sign in or Sign up
          </Link>
          <Link
            href="/profile"
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-slate-50"
          >
            View Profile
          </Link>
        </div>
      </section>

      <section aria-label="Suite modules" className="grid gap-4 sm:grid-cols-3">
        {MODULES.map((mod) => (
          <Link
            key={mod.href}
            href={mod.href}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors hover:border-slate-900"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                  {mod.badge}
                </span>
                <span className="font-mono text-xs text-slate-500">
                  {mod.path}
                </span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-slate-950">
                {mod.title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">
                {mod.description}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center text-sm font-semibold text-slate-950 group-hover:underline">
              Open placeholder →
            </span>
          </Link>
        ))}
      </section>
    </div>
  );
}

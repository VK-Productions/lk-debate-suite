import Link from "next/link";

interface PlaceholderViewProps {
  title: string;
  route: string;
  description: string;
}

export function PlaceholderView({
  title,
  route,
  description,
}: PlaceholderViewProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-slate-700">
          Phase 0 Placeholder
        </span>
        <span className="font-mono text-xs text-slate-500">{route}</span>
      </div>
      <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950">
        {title}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-700">
        {description}
      </p>
      <div className="mt-5">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-50"
        >
          ← Back to Home
        </Link>
      </div>
    </section>
  );
}

import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  getFormatBadgeLabel,
  getLanguageBadgeLabel,
  getStatusMeta,
  isOpenOrLiveStatus,
  type TournamentRow,
} from "@/lib/tournaments";

function TournamentCard({ tournament }: { tournament: TournamentRow }) {
  const statusMeta = getStatusMeta(tournament.status);
  const formatLabel = getFormatBadgeLabel(tournament.format);
  const languageLabel = getLanguageBadgeLabel(tournament.language);
  const roundsLabel =
    tournament.rounds_count === 1
      ? "1 round"
      : `${tournament.rounds_count} rounds`;
  const inviteCode = tournament.invite_code?.trim();

  return (
    <Link
      href={`/tab/${tournament.id}`}
      className="block rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition-colors hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-950"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="min-w-0 flex-1 break-words text-base font-bold leading-snug text-slate-950">
          {tournament.name}
        </h3>
        <span
          className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusMeta.className}`}
        >
          {statusMeta.label}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 text-xs font-semibold text-white">
          {formatLabel}
        </span>
        <span className="inline-flex items-center rounded-md border border-slate-300 bg-slate-50 px-2 py-0.5 text-xs font-semibold text-slate-800">
          {languageLabel}
        </span>
        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
          {roundsLabel}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-600">Invite code</span>
          {inviteCode ? (
            <code className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-bold tracking-wider text-slate-950">
              {inviteCode}
            </code>
          ) : (
            <span className="text-slate-500">Pending</span>
          )}
        </div>
        <span className="font-semibold text-slate-900">Open →</span>
      </div>
    </Link>
  );
}

async function TournamentsList() {
  await io();

  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return (
      <div
        role="status"
        className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-relaxed text-amber-950"
      >
        Supabase is not configured yet. Add{" "}
        <code className="font-mono font-semibold">
          NEXT_PUBLIC_SUPABASE_URL
        </code>{" "}
        and{" "}
        <code className="font-mono font-semibold">
          NEXT_PUBLIC_SUPABASE_ANON_KEY
        </code>{" "}
        to <code className="font-mono font-semibold">.env.local</code> to load
        tournaments.
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("tournaments")
    .select(
      "id, organizer_id, name, slug, format, language, rounds_count, status, invite_code, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-950"
      >
        <p className="font-semibold">Unable to load tournaments.</p>
        <p className="mt-1 break-words text-red-900">{error.message}</p>
      </div>
    );
  }

  const rows: TournamentRow[] = (data ?? []) as TournamentRow[];
  const myTournaments = user
    ? rows.filter((t) => t.organizer_id === user.id)
    : [];
  const openLiveTournaments = rows.filter((t) => isOpenOrLiveStatus(t.status));

  return (
    <div className="space-y-8">
      <section aria-labelledby="my-tournaments-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="my-tournaments-heading"
            className="text-lg font-bold tracking-tight text-slate-950"
          >
            My Tournaments
          </h2>
          {user && (
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
              {myTournaments.length}
            </span>
          )}
        </div>

        {!user ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700 shadow-xs">
            <p>Sign in to view and manage tournaments you organize.</p>
            <Link
              href="/login"
              className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-slate-50"
            >
              Sign in
            </Link>
          </div>
        ) : myTournaments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-700">
            <p>You have not created any tournaments yet.</p>
            <Link
              href="/tab/new"
              className="mt-3 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
            >
              + New Tournament
            </Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {myTournaments.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))}
          </div>
        )}
      </section>

      <section
        aria-labelledby="open-live-tournaments-heading"
        className="space-y-3"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="open-live-tournaments-heading"
            className="text-lg font-bold tracking-tight text-slate-950"
          >
            Open / Live Tournaments
          </h2>
          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
            {openLiveTournaments.length}
          </span>
        </div>

        {openLiveTournaments.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-5 text-sm text-slate-700">
            No open or live tournaments are available right now.
          </div>
        ) : (
          <div className="grid gap-3">
            {openLiveTournaments.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function TournamentsSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading tournaments">
      {[0, 1].map((section) => (
        <div key={section} className="space-y-3">
          <div className="h-6 w-44 animate-pulse rounded-lg bg-slate-200" />
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="h-5 w-2/3 animate-pulse rounded bg-slate-200" />
            <div className="mt-3 flex gap-2">
              <div className="h-5 w-14 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-10 animate-pulse rounded bg-slate-200" />
              <div className="h-5 w-16 animate-pulse rounded bg-slate-200" />
            </div>
            <div className="mt-4 h-4 w-full animate-pulse rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function TabPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
            OpenTab LK
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
            Tournaments
          </h1>
          <p className="mt-1 text-sm text-slate-700">
            Create and browse Sri Lankan debate tournaments across English,
            Sinhala, and Tamil.
          </p>
        </div>

        <Link
          href="/tab/new"
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 sm:w-auto"
        >
          + New Tournament
        </Link>
      </header>

      <Suspense fallback={<TournamentsSkeleton />}>
        <TournamentsList />
      </Suspense>
    </div>
  );
}

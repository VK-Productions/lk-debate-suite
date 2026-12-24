import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  getFormatBadgeLabel,
  getLanguageBadgeLabel,
  getStatusMeta,
  type TournamentRow,
} from "@/lib/tournaments";
import { JoinTournamentForm } from "./JoinTournamentForm";

const INVITE_CODE_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

function escapeLikePattern(value: string): string {
  return value.replace(/[%_\\]/g, "\\$&");
}

async function JoinTournamentContent({
  params,
}: {
  params: Promise<{ invite_code: string }>;
}) {
  await io();

  const { invite_code: rawParam } = await params;
  const inviteCode = decodeURIComponent(rawParam).trim();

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
        to <code className="font-mono font-semibold">.env.local</code> before
        registering.
      </div>
    );
  }

  if (!INVITE_CODE_REGEX.test(inviteCode)) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-xs">
        <h1 className="text-lg font-bold text-slate-950">
          Invalid invite link
        </h1>
        <p className="mt-1 text-sm text-slate-700">
          Please double-check the invite link shared by the organizer.
        </p>
        <Link
          href="/tab"
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Browse Tournaments
        </Link>
      </section>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: tournamentData, error } = await supabase
    .from("tournaments")
    .select(
      "id, organizer_id, name, slug, format, language, rounds_count, status, invite_code, created_at"
    )
    .ilike("invite_code", escapeLikePattern(inviteCode))
    .maybeSingle();

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-950"
      >
        <p className="font-semibold">Unable to look up tournament.</p>
        <p className="mt-1 break-words text-red-900">{error.message}</p>
      </div>
    );
  }

  if (!tournamentData) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <h1 className="text-lg font-bold text-slate-950">
          Tournament not found
        </h1>
        <p className="mt-1 text-sm text-slate-700">
          No open tournament matches invite code{" "}
          <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs font-bold text-slate-950">
            {inviteCode}
          </code>
          .
        </p>
        <Link
          href="/tab"
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Browse Tournaments
        </Link>
      </section>
    );
  }

  const tournament = tournamentData as TournamentRow;
  const statusMeta = getStatusMeta(tournament.status);
  const formatLabel = getFormatBadgeLabel(tournament.format);
  const languageLabel = getLanguageBadgeLabel(tournament.language);
  const isOpen = tournament.status.trim().toLowerCase() === "open";

  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          Tournament Registration
        </p>
        <div className="mt-1 flex flex-wrap items-start justify-between gap-2">
          <h1 className="min-w-0 flex-1 break-words text-2xl font-bold tracking-tight text-slate-950">
            {tournament.name}
          </h1>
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
        </div>
      </div>

      {!isOpen ? (
        <div className="space-y-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          <p className="font-semibold">Registration is closed.</p>
          <p>
            This tournament is currently marked as{" "}
            <strong>{statusMeta.label}</strong>. Registration is only available
            when status is <strong>Open</strong>.
          </p>
          <Link
            href={`/tab/${tournament.id}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-amber-400 bg-white px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-100"
          >
            View Tournament Dashboard
          </Link>
        </div>
      ) : !user ? (
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800">
          <p className="font-semibold text-slate-950">Sign in to register</p>
          <p>
            You need an account to register a Team or Adjudicator for this
            tournament. Sign in, then return to this invite link.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Sign in
            </Link>
            <Link
              href={`/tab/${tournament.id}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-slate-100"
            >
              View Dashboard
            </Link>
          </div>
        </div>
      ) : (
        <div className="border-t border-slate-100 pt-4">
          <JoinTournamentForm inviteCode={inviteCode} />
        </div>
      )}
    </section>
  );
}

function JoinTournamentSkeleton() {
  return (
    <div
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      aria-busy="true"
      aria-label="Loading registration"
    >
      <div className="h-7 w-2/3 animate-pulse rounded bg-slate-200" />
      <div className="flex gap-2">
        <div className="h-5 w-14 animate-pulse rounded bg-slate-200" />
        <div className="h-5 w-10 animate-pulse rounded bg-slate-200" />
      </div>
      <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
      <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
    </div>
  );
}

export default function JoinTournamentPage({
  params,
}: {
  params: Promise<{ invite_code: string }>;
}) {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link
        href="/tab"
        className="inline-flex min-h-10 items-center text-sm font-semibold text-slate-700 hover:text-slate-950 hover:underline"
      >
        ← Back to Tournaments
      </Link>

      <Suspense fallback={<JoinTournamentSkeleton />}>
        <JoinTournamentContent params={params} />
      </Suspense>
    </div>
  );
}

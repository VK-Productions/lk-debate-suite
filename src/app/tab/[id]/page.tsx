import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  getFormatBadgeLabel,
  getLanguageBadgeLabel,
  getStatusMeta,
  type AdjudicatorRow,
  type MatchRow,
  type RoundRow,
  type TeamRow,
  type TournamentRow,
} from "@/lib/tournaments";
import { CopyInviteLinkButton } from "./CopyInviteLinkButton";
import {
  AddAdjudicatorForm,
  AddTeamForm,
  RemoveParticipantButton,
  RoundOneControls,
  StatusToggle,
} from "./OrganizerControls";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function getFirstParam(
  value: string | string[] | undefined
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function TournamentDashboardContent({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  await io();

  const [{ id }, query] = await Promise.all([params, searchParams]);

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
        this tournament.
      </div>
    );
  }

  if (!UUID_REGEX.test(id)) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white p-5 shadow-xs">
        <h1 className="text-lg font-bold text-slate-950">
          Tournament not found
        </h1>
        <p className="mt-1 text-sm text-slate-700">
          The tournament link appears to be invalid.
        </p>
        <Link
          href="/tab"
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Back to Tournaments
        </Link>
      </section>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: tournamentData, error: tournamentError } = await supabase
    .from("tournaments")
    .select(
      "id, organizer_id, name, slug, format, language, rounds_count, status, invite_code, created_at"
    )
    .eq("id", id)
    .maybeSingle();

  if (tournamentError) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-300 bg-red-50 p-4 text-sm text-red-950"
      >
        <p className="font-semibold">Unable to load tournament.</p>
        <p className="mt-1 break-words text-red-900">
          {tournamentError.message}
        </p>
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
          This tournament does not exist or is currently private.
        </p>
        <Link
          href="/tab"
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          Back to Tournaments
        </Link>
      </section>
    );
  }

  const tournament = tournamentData as TournamentRow;
  const isOrganizer = Boolean(user && tournament.organizer_id === user.id);

  const [teamsRes, adjRes, roundRes] = await Promise.all([
    supabase
      .from("teams")
      .select("id, tournament_id, name, institution, created_by, created_at")
      .eq("tournament_id", tournament.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("adjudicators")
      .select("id, tournament_id, name, institution, user_id, created_at")
      .eq("tournament_id", tournament.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("rounds")
      .select("id, tournament_id, round_number, motion, infoslide, status, created_at")
      .eq("tournament_id", tournament.id)
      .eq("round_number", 1)
      .maybeSingle(),
  ]);

  const teams = (teamsRes.data ?? []) as TeamRow[];
  const adjudicators = (adjRes.data ?? []) as AdjudicatorRow[];
  const roundOne = (roundRes.data ?? null) as RoundRow | null;

  let matches: MatchRow[] = [];
  let matchesError: string | null = null;
  if (roundOne) {
    const matchesRes = await supabase
      .from("matches")
      .select(
        "id, tournament_id, round_id, room_name, gov_team_id, opp_team_id, chair_adjudicator_id, created_at"
      )
      .eq("tournament_id", tournament.id)
      .eq("round_id", roundOne.id)
      .order("created_at", { ascending: true });

    if (matchesRes.error) {
      matchesError = matchesRes.error.message;
    } else {
      matches = (matchesRes.data ?? []) as MatchRow[];
    }
  }

  const teamMap = new Map(teams.map((t) => [t.id, t]));
  const adjMap = new Map(adjudicators.map((a) => [a.id, a]));

  const pairedTeamIds = new Set<string>();
  for (const m of matches) {
    if (m.gov_team_id) pairedTeamIds.add(m.gov_team_id);
    if (m.opp_team_id) pairedTeamIds.add(m.opp_team_id);
  }
  const unpairedTeams =
    matches.length > 0 ? teams.filter((t) => !pairedTeamIds.has(t.id)) : [];

  const statusMeta = getStatusMeta(tournament.status);
  const formatLabel = getFormatBadgeLabel(tournament.format);
  const languageLabel = getLanguageBadgeLabel(tournament.language);
  const roundsLabel =
    tournament.rounds_count === 1
      ? "1 round"
      : `${tournament.rounds_count} rounds`;
  const inviteCode = tournament.invite_code?.trim() || null;

  const registeredKind = getFirstParam(query.registered);
  const registeredName = getFirstParam(query.name);
  const showRegisteredBanner =
    registeredKind === "team" || registeredKind === "adjudicator";

  return (
    <div className="space-y-6">
      {showRegisteredBanner && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-medium text-emerald-950"
        >
          {registeredKind === "team"
            ? `Team registration confirmed${registeredName ? `: "${registeredName}"` : ""}. Welcome to ${tournament.name}!`
            : `Adjudicator registration confirmed${registeredName ? `: "${registeredName}"` : ""}. Welcome to ${tournament.name}!`}
        </div>
      )}

      <header className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              OpenTab LK
            </p>
            <h1 className="mt-1 break-words text-2xl font-bold tracking-tight text-slate-950">
              {tournament.name}
            </h1>
          </div>
          <span
            className={`inline-flex shrink-0 items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusMeta.className}`}
          >
            {statusMeta.label}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center rounded-md bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
            {formatLabel}
          </span>
          <span className="inline-flex items-center rounded-md border border-slate-300 bg-slate-50 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
            {languageLabel}
          </span>
          <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
            {roundsLabel}
          </span>
          {isOrganizer && (
            <span className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-900">
              Organizer View
            </span>
          )}
        </div>

        <div className="border-t border-slate-100 pt-4">
          <CopyInviteLinkButton
            inviteCode={inviteCode}
            isOpen={tournament.status.trim().toLowerCase() === "open"}
          />
        </div>
      </header>

      {isOrganizer && (
        <section
          aria-labelledby="organizer-controls-heading"
          className="space-y-4 rounded-2xl border border-slate-300 bg-white p-5 shadow-xs"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
              Organizer Controls
            </p>
            <h2
              id="organizer-controls-heading"
              className="mt-0.5 text-lg font-bold tracking-tight text-slate-950"
            >
              Manage Tournament
            </h2>
          </div>

          <StatusToggle
            tournamentId={tournament.id}
            currentStatus={tournament.status}
          />

          <div className="grid gap-4 border-t border-slate-100 pt-4">
            <AddTeamForm tournamentId={tournament.id} />
            <AddAdjudicatorForm tournamentId={tournament.id} />
          </div>

          <div className="border-t border-slate-100 pt-4">
            <RoundOneControls
              tournamentId={tournament.id}
              format={tournament.format}
              teamCount={teams.length}
              hasExistingDraw={matches.length > 0}
              initialMotion={roundOne?.motion ?? ""}
              initialInfoslide={roundOne?.infoslide ?? ""}
            />
          </div>
        </section>
      )}

      <section
        aria-labelledby="round1-draw-heading"
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="round1-draw-heading"
            className="text-lg font-bold tracking-tight text-slate-950"
          >
            Round 1 Draw
          </h2>
          {matches.length > 0 && (
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
              {matches.length} {matches.length === 1 ? "room" : "rooms"}
            </span>
          )}
        </div>

        {(roundOne?.motion || roundOne?.infoslide) && (
          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4">
            {roundOne.motion && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Motion
                </p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm font-semibold leading-relaxed text-slate-950">
                  {roundOne.motion}
                </p>
              </div>
            )}
            {roundOne.infoslide && (
              <div className={roundOne.motion ? "border-t border-slate-200 pt-2" : ""}>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Infoslide
                </p>
                <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-800">
                  {roundOne.infoslide}
                </p>
              </div>
            )}
          </div>
        )}

        {(roundRes.error || matchesError) && (
          <p
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
          >
            Unable to load Round 1 draw: {roundRes.error?.message ?? matchesError}
          </p>
        )}

        {matches.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-700">
            Round 1 draw has not been generated yet.
          </div>
        ) : (
          <div className="grid gap-3">
            {matches.map((match) => {
              const gov = match.gov_team_id
                ? teamMap.get(match.gov_team_id)
                : null;
              const opp = match.opp_team_id
                ? teamMap.get(match.opp_team_id)
                : null;
              const chair = match.chair_adjudicator_id
                ? adjMap.get(match.chair_adjudicator_id)
                : null;

              return (
                <article
                  key={match.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <h3 className="text-sm font-bold text-slate-950">
                      {match.room_name}
                    </h3>
                    <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-700 border border-slate-200">
                      Chair:{" "}
                      <span className="font-semibold text-slate-950">
                        {chair ? chair.name : "TBD"}
                      </span>
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-lg border border-emerald-200 bg-white p-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                        Gov
                      </p>
                      <p className="mt-0.5 break-words text-sm font-semibold text-slate-950">
                        {gov ? gov.name : "Unassigned"}
                      </p>
                      {gov?.institution && (
                        <p className="break-words text-xs text-slate-600">
                          {gov.institution}
                        </p>
                      )}
                    </div>

                    <div className="rounded-lg border border-amber-200 bg-white p-2.5">
                      <p className="text-[11px] font-bold uppercase tracking-wide text-amber-800">
                        Opp
                      </p>
                      <p className="mt-0.5 break-words text-sm font-semibold text-slate-950">
                        {opp ? opp.name : "Unassigned"}
                      </p>
                      {opp?.institution && (
                        <p className="break-words text-xs text-slate-600">
                          {opp.institution}
                        </p>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {unpairedTeams.length > 0 && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                <p className="font-bold">Unpaired / Bye</p>
                <p className="mt-1">
                  {unpairedTeams.map((t) => t.name).join(", ")}
                </p>
              </div>
            )}
          </div>
        )}
      </section>

      <section
        aria-labelledby="teams-heading"
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="teams-heading"
            className="text-lg font-bold tracking-tight text-slate-950"
          >
            Teams
          </h2>
          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
            {teams.length}
          </span>
        </div>

        {teamsRes.error && (
          <p
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
          >
            Unable to load teams: {teamsRes.error.message}
          </p>
        )}

        {teams.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-700">
            No teams registered yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {teams.map((team) => (
              <li
                key={team.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-slate-950">
                    {team.name}
                  </p>
                  {team.institution && (
                    <p className="break-words text-xs text-slate-600">
                      {team.institution}
                    </p>
                  )}
                </div>
                {isOrganizer && (
                  <RemoveParticipantButton
                    tournamentId={tournament.id}
                    participantId={team.id}
                    kind="team"
                    name={team.name}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section
        aria-labelledby="adjudicators-heading"
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="adjudicators-heading"
            className="text-lg font-bold tracking-tight text-slate-950"
          >
            Adjudicators
          </h2>
          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
            {adjudicators.length}
          </span>
        </div>

        {adjRes.error && (
          <p
            role="alert"
            className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-xs text-red-900"
          >
            Unable to load adjudicators: {adjRes.error.message}
          </p>
        )}

        {adjudicators.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-700">
            No adjudicators registered yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {adjudicators.map((adj) => (
              <li
                key={adj.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="break-words text-sm font-semibold text-slate-950">
                    {adj.name}
                  </p>
                  {adj.institution && (
                    <p className="break-words text-xs text-slate-600">
                      {adj.institution}
                    </p>
                  )}
                </div>
                {isOrganizer && (
                  <RemoveParticipantButton
                    tournamentId={tournament.id}
                    participantId={adj.id}
                    kind="adjudicator"
                    name={adj.name}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function TournamentDetailSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading tournament">
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="h-7 w-2/3 animate-pulse rounded bg-slate-200" />
        <div className="flex gap-2">
          <div className="h-5 w-14 animate-pulse rounded bg-slate-200" />
          <div className="h-5 w-10 animate-pulse rounded bg-slate-200" />
          <div className="h-5 w-16 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="h-11 w-44 animate-pulse rounded-xl bg-slate-100" />
      </div>
      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="h-6 w-36 animate-pulse rounded bg-slate-200" />
        <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />
      </div>
    </div>
  );
}

export default function TournamentDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <div className="space-y-4">
      <Link
        href="/tab"
        className="inline-flex min-h-10 items-center text-sm font-semibold text-slate-700 hover:text-slate-950 hover:underline"
      >
        ← Back to Tournaments
      </Link>

      <Suspense fallback={<TournamentDetailSkeleton />}>
        <TournamentDashboardContent
          params={params}
          searchParams={searchParams}
        />
      </Suspense>
    </div>
  );
}

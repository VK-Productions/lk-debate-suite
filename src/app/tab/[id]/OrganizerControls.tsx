"use client";

import { useActionState, useState, useTransition } from "react";
import {
  MANAGE_STATUS_OPTIONS,
  isTwoTeamFormat,
  type TournamentManageStatus,
} from "@/lib/tournaments";
import {
  addAdjudicatorAction,
  addTeamAction,
  generateRoundOneDrawAction,
  removeAdjudicatorAction,
  removeTeamAction,
  saveRoundOneMotionAction,
  updateTournamentStatusAction,
  type ActionFeedbackState,
} from "./actions";

const EMPTY_STATE: ActionFeedbackState = { error: null, success: null };

export function StatusToggle({
  tournamentId,
  currentStatus,
}: {
  tournamentId: string;
  currentStatus: string;
}) {
  const [state, formAction, isPending] = useActionState(
    updateTournamentStatusAction,
    EMPTY_STATE
  );
  const normalized = currentStatus.trim().toLowerCase();

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
        Tournament Status
      </p>
      <div
        role="group"
        aria-label="Tournament status toggle"
        className="grid grid-cols-3 gap-2"
      >
        {MANAGE_STATUS_OPTIONS.map((option) => {
          const isActive = normalized === option.value;
          const activeStyles: Record<TournamentManageStatus, string> = {
            draft: "border-slate-950 bg-slate-950 text-white",
            open: "border-emerald-700 bg-emerald-700 text-white",
            live: "border-amber-600 bg-amber-600 text-white",
          };

          return (
            <form key={option.value} action={formAction}>
              <input type="hidden" name="tournament_id" value={tournamentId} />
              <input type="hidden" name="status" value={option.value} />
              <button
                type="submit"
                disabled={isPending || isActive}
                aria-pressed={isActive}
                className={`flex min-h-11 w-full items-center justify-center rounded-xl border px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-default ${
                  isActive
                    ? activeStyles[option.value]
                    : "border-slate-300 bg-white text-slate-900 hover:border-slate-500 hover:bg-slate-50 disabled:opacity-60"
                }`}
              >
                {option.label}
              </button>
            </form>
          );
        })}
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900"
        >
          {state.error}
        </p>
      )}
      {state.success && (
        <p
          role="status"
          className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-950"
        >
          {state.success}
        </p>
      )}
    </div>
  );
}

export function AddTeamForm({ tournamentId }: { tournamentId: string }) {
  const [name, setName] = useState("");
  const [institution, setInstitution] = useState("");

  const [state, formAction, isPending] = useActionState(
    async (prev: ActionFeedbackState, formData: FormData) => {
      const result = await addTeamAction(prev, formData);
      if (!result.error) {
        setName("");
        setInstitution("");
      }
      return result;
    },
    EMPTY_STATE
  );

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
    >
      <input type="hidden" name="tournament_id" value={tournamentId} />
      <p className="text-sm font-bold text-slate-950">Add Team</p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="add-team-name"
            className="block text-xs font-semibold text-slate-700"
          >
            Team Name
          </label>
          <input
            id="add-team-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Royal College A"
            className="mt-1 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="add-team-institution"
            className="block text-xs font-semibold text-slate-700"
          >
            Institution (optional)
          </label>
          <input
            id="add-team-institution"
            name="institution"
            type="text"
            maxLength={120}
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="e.g. Royal College"
            className="mt-1 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
          />
        </div>
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900"
        >
          {state.error}
        </p>
      )}
      {state.success && (
        <p
          role="status"
          className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-950"
        >
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isPending ? "Adding..." : "+ Add Team"}
      </button>
    </form>
  );
}

export function AddAdjudicatorForm({
  tournamentId,
}: {
  tournamentId: string;
}) {
  const [name, setName] = useState("");
  const [institution, setInstitution] = useState("");

  const [state, formAction, isPending] = useActionState(
    async (prev: ActionFeedbackState, formData: FormData) => {
      const result = await addAdjudicatorAction(prev, formData);
      if (!result.error) {
        setName("");
        setInstitution("");
      }
      return result;
    },
    EMPTY_STATE
  );

  return (
    <form
      action={formAction}
      className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
    >
      <input type="hidden" name="tournament_id" value={tournamentId} />
      <p className="text-sm font-bold text-slate-950">Add Adjudicator</p>
      <div className="grid gap-2.5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="add-adj-name"
            className="block text-xs font-semibold text-slate-700"
          >
            Full Name
          </label>
          <input
            id="add-adj-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Nimal Perera"
            className="mt-1 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="add-adj-institution"
            className="block text-xs font-semibold text-slate-700"
          >
            Institution (optional)
          </label>
          <input
            id="add-adj-institution"
            name="institution"
            type="text"
            maxLength={120}
            value={institution}
            onChange={(e) => setInstitution(e.target.value)}
            placeholder="e.g. University of Colombo"
            className="mt-1 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
          />
        </div>
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900"
        >
          {state.error}
        </p>
      )}
      {state.success && (
        <p
          role="status"
          className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-950"
        >
          {state.success}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {isPending ? "Adding..." : "+ Add Adjudicator"}
      </button>
    </form>
  );
}

export function RemoveParticipantButton({
  tournamentId,
  participantId,
  kind,
  name,
}: {
  tournamentId: string;
  participantId: string;
  kind: "team" | "adjudicator";
  name: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleRemove() {
    setError(null);
    const formData = new FormData();
    formData.set("tournament_id", tournamentId);
    if (kind === "team") {
      formData.set("team_id", participantId);
    } else {
      formData.set("adjudicator_id", participantId);
    }

    startTransition(async () => {
      const result =
        kind === "team"
          ? await removeTeamAction(formData)
          : await removeAdjudicatorAction(formData);
      if (result.error) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="shrink-0 text-right">
      <button
        type="button"
        onClick={handleRemove}
        disabled={isPending}
        aria-label={`Remove ${name}`}
        className="inline-flex min-h-10 items-center justify-center rounded-lg border border-red-200 bg-white px-3 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:border-red-400 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending ? "Removing..." : "Remove"}
      </button>
      {error && (
        <p role="alert" className="mt-1 max-w-44 text-[11px] text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export function RoundOneControls({
  tournamentId,
  format,
  teamCount,
  hasExistingDraw,
  initialMotion,
  initialInfoslide,
}: {
  tournamentId: string;
  format: string;
  teamCount: number;
  hasExistingDraw: boolean;
  initialMotion: string;
  initialInfoslide: string;
}) {
  const [motion, setMotion] = useState(initialMotion);
  const [infoslide, setInfoslide] = useState(initialInfoslide);
  const [motionState, motionAction, isSavingMotion] = useActionState(
    saveRoundOneMotionAction,
    EMPTY_STATE
  );
  const [drawState, drawAction, isGenerating] = useActionState(
    generateRoundOneDrawAction,
    EMPTY_STATE
  );

  const supportsTwoTeamDraw = isTwoTeamFormat(format);
  const canGenerate = supportsTwoTeamDraw && teamCount >= 2;

  return (
    <div className="space-y-4">
      <form
        action={motionAction}
        className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
      >
        <input type="hidden" name="tournament_id" value={tournamentId} />
        <p className="text-sm font-bold text-slate-950">
          Round 1 Motion &amp; Infoslide
        </p>
        <div>
          <label
            htmlFor="round1-motion"
            className="block text-xs font-semibold text-slate-700"
          >
            Motion
          </label>
          <textarea
            id="round1-motion"
            name="motion"
            rows={2}
            maxLength={500}
            value={motion}
            onChange={(e) => setMotion(e.target.value)}
            placeholder="e.g. This House would..."
            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
          />
        </div>
        <div>
          <label
            htmlFor="round1-infoslide"
            className="block text-xs font-semibold text-slate-700"
          >
            Infoslide (optional)
          </label>
          <textarea
            id="round1-infoslide"
            name="infoslide"
            rows={3}
            maxLength={2000}
            value={infoslide}
            onChange={(e) => setInfoslide(e.target.value)}
            placeholder="Optional background context for teams..."
            className="mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
          />
        </div>

        {motionState.error && (
          <p
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900"
          >
            {motionState.error}
          </p>
        )}
        {motionState.success && (
          <p
            role="status"
            className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-950"
          >
            {motionState.success}
          </p>
        )}

        <button
          type="submit"
          disabled={isSavingMotion}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSavingMotion ? "Saving..." : "Save Round 1 Motion"}
        </button>
      </form>

      <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
        <p className="text-sm font-bold text-slate-950">Round 1 Random Draw</p>

        {!supportsTwoTeamDraw ? (
          <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-950">
            The random Round 1 draw generator currently supports 2-team formats
            (WSDC, APD, Sinhala Custom). British Parliamentary (BP) draw support
            will be added in Week 3.
          </p>
        ) : (
          <p className="text-xs leading-relaxed text-slate-600">
            Shuffles registered teams randomly, pairs Gov vs Opp into Room 1,
            Room 2, etc., and distributes adjudicators as chairs round-robin.
            {teamCount < 2 && " Add at least 2 teams to generate a draw."}
            {teamCount >= 2 &&
              teamCount % 2 === 1 &&
              " Odd team count: 1 team will be left unpaired as a bye."}
          </p>
        )}

        <form
          action={drawAction}
          onSubmit={(e) => {
            if (
              hasExistingDraw &&
              !window.confirm(
                "Regenerate Round 1 draw? This replaces all existing Round 1 room pairings (your saved motion and infoslide will be kept)."
              )
            ) {
              e.preventDefault();
            }
          }}
        >
          <input type="hidden" name="tournament_id" value={tournamentId} />
          <button
            type="submit"
            disabled={isGenerating || !canGenerate}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            {isGenerating
              ? "Generating..."
              : hasExistingDraw
                ? "Regenerate Round 1 Draw"
                : "Generate Round 1 Draw"}
          </button>
        </form>

        {drawState.error && (
          <p
            role="alert"
            className="rounded-lg border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-900"
          >
            {drawState.error}
          </p>
        )}
        {drawState.success && (
          <p
            role="status"
            className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-950"
          >
            {drawState.success}
          </p>
        )}
      </div>
    </div>
  );
}

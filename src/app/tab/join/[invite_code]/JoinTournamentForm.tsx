"use client";

import { useActionState, useState } from "react";
import {
  registerViaInviteAction,
  type JoinTournamentState,
} from "./actions";

type RegistrationRole = "team" | "adjudicator";

const INITIAL_STATE: JoinTournamentState = { error: null };

export function JoinTournamentForm({ inviteCode }: { inviteCode: string }) {
  const [role, setRole] = useState<RegistrationRole>("team");
  const [name, setName] = useState("");
  const [institution, setInstitution] = useState("");

  const [state, formAction, isPending] = useActionState(
    registerViaInviteAction,
    INITIAL_STATE
  );

  return (
    <form action={formAction} className="space-y-5">
      <input type="hidden" name="invite_code" value={inviteCode} />
      <input type="hidden" name="role" value={role} />

      <div
        role="tablist"
        aria-label="Registration type"
        className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={role === "team"}
          onClick={() => setRole("team")}
          className={`min-h-11 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            role === "team"
              ? "bg-white text-slate-950 shadow-xs"
              : "text-slate-700 hover:text-slate-950"
          }`}
        >
          Team
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={role === "adjudicator"}
          onClick={() => setRole("adjudicator")}
          className={`min-h-11 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
            role === "adjudicator"
              ? "bg-white text-slate-950 shadow-xs"
              : "text-slate-700 hover:text-slate-950"
          }`}
        >
          Adjudicator
        </button>
      </div>

      <div>
        <label
          htmlFor="join-name"
          className="block text-sm font-semibold text-slate-900"
        >
          {role === "team" ? "Team Name" : "Full Name"}
        </label>
        <input
          id="join-name"
          name="name"
          type="text"
          required
          minLength={2}
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={
            role === "team" ? "e.g. Royal College A" : "e.g. Nimal Perera"
          }
          className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
        />
      </div>

      <div>
        <label
          htmlFor="join-institution"
          className="block text-sm font-semibold text-slate-900"
        >
          Institution{" "}
          <span className="font-normal text-slate-500">(optional)</span>
        </label>
        <input
          id="join-institution"
          name="institution"
          type="text"
          maxLength={120}
          value={institution}
          onChange={(e) => setInstitution(e.target.value)}
          placeholder="e.g. University of Colombo"
          className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
        />
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-900"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isPending
          ? "Registering..."
          : role === "team"
            ? "Register Team"
            : "Register as Adjudicator"}
      </button>
    </form>
  );
}

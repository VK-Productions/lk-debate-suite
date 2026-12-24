"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  CREATE_STATUS_OPTIONS,
  FORMAT_OPTIONS,
  LANGUAGE_OPTIONS,
  type TournamentCreateStatus,
  type TournamentFormat,
  type TournamentLanguage,
} from "@/lib/tournaments";
import {
  createTournamentAction,
  type CreateTournamentState,
} from "./actions";

const INITIAL_STATE: CreateTournamentState = { error: null };

export function NewTournamentForm() {
  const [state, formAction, isPending] = useActionState(
    createTournamentAction,
    INITIAL_STATE
  );

  const [name, setName] = useState("");
  const [format, setFormat] = useState<TournamentFormat>("wsdc");
  const [language, setLanguage] = useState<TournamentLanguage>("en");
  const [roundsCount, setRoundsCount] = useState("4");
  const [status, setStatus] = useState<TournamentCreateStatus>("draft");

  return (
    <form action={formAction} className="space-y-6">
      <div>
        <label
          htmlFor="tournament-name"
          className="block text-sm font-semibold text-slate-900"
        >
          Tournament Name
        </label>
        <input
          id="tournament-name"
          name="name"
          type="text"
          required
          minLength={3}
          maxLength={120}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Colombo Schools Open 2026"
          className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base text-slate-950 placeholder:text-slate-400 focus:border-slate-950 focus:outline-none"
        />
        <p className="mt-1.5 text-xs text-slate-600">
          English, Sinhala, or Tamil names are supported. A unique URL slug is
          generated automatically.
        </p>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-slate-900">
          Format Preset
        </legend>
        <div className="grid gap-2.5">
          {FORMAT_OPTIONS.map((option) => {
            const isSelected = format === option.value;
            return (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  isSelected
                    ? "border-slate-950 bg-slate-50 ring-1 ring-slate-950"
                    : "border-slate-300 bg-white hover:border-slate-400"
                }`}
              >
                <input
                  type="radio"
                  name="format"
                  value={option.value}
                  checked={isSelected}
                  onChange={() => setFormat(option.value)}
                  className="mt-1 h-4 w-4 shrink-0 accent-slate-950"
                />
                <span className="min-w-0">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-slate-950">
                      {option.label}
                    </span>
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 text-[11px] font-semibold text-white">
                      {option.badge}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
                    {option.helper}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold text-slate-900">
          Language
        </legend>
        <div className="grid grid-cols-3 gap-2">
          {LANGUAGE_OPTIONS.map((option) => {
            const isSelected = language === option.value;
            return (
              <label
                key={option.value}
                className={`flex min-h-12 cursor-pointer flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition-colors ${
                  isSelected
                    ? "border-slate-950 bg-slate-950 text-white"
                    : "border-slate-300 bg-white text-slate-900 hover:border-slate-400"
                }`}
              >
                <input
                  type="radio"
                  name="language"
                  value={option.value}
                  checked={isSelected}
                  onChange={() => setLanguage(option.value)}
                  className="sr-only"
                />
                <span className="text-xs font-bold tracking-wide">
                  {option.badge}
                </span>
                <span
                  className={`mt-0.5 text-xs ${
                    isSelected ? "text-slate-200" : "text-slate-600"
                  }`}
                >
                  {option.label}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div>
        <label
          htmlFor="rounds-count"
          className="block text-sm font-semibold text-slate-900"
        >
          Rounds Count
        </label>
        <input
          id="rounds-count"
          name="rounds_count"
          type="number"
          inputMode="numeric"
          required
          min={1}
          max={12}
          step={1}
          value={roundsCount}
          onChange={(e) => setRoundsCount(e.target.value)}
          className="mt-1.5 block min-h-11 w-32 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-base font-medium text-slate-950 focus:border-slate-950 focus:outline-none"
        />
        <p className="mt-1.5 text-xs text-slate-600">
          Choose between 1 and 12 rounds.
        </p>
      </div>

      <fieldset className="space-y-2.5">
        <legend className="text-sm font-semibold text-slate-900">Status</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {CREATE_STATUS_OPTIONS.map((option) => {
            const isSelected = status === option.value;
            return (
              <label
                key={option.value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors ${
                  isSelected
                    ? "border-slate-950 bg-slate-50 ring-1 ring-slate-950"
                    : "border-slate-300 bg-white hover:border-slate-400"
                }`}
              >
                <input
                  type="radio"
                  name="status"
                  value={option.value}
                  checked={isSelected}
                  onChange={() => setStatus(option.value)}
                  className="mt-1 h-4 w-4 shrink-0 accent-slate-950"
                />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-950">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-slate-600">
                    {option.helper}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      {state.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 px-3.5 py-2.5 text-sm text-red-900"
        >
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-2.5 pt-2 sm:flex-row sm:justify-end">
        <Link
          href="/tab"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50 sm:w-auto"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isPending ? "Creating..." : "Create Tournament"}
        </button>
      </div>
    </form>
  );
}

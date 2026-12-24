import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { NewTournamentForm } from "./NewTournamentForm";

async function ProtectedNewTournament() {
  await io();

  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    redirect("/login");
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return <NewTournamentForm />;
}

function NewTournamentFallback() {
  return (
    <div className="space-y-3 py-4" aria-busy="true">
      <p className="text-sm font-medium text-slate-600">Checking session...</p>
      <div className="h-11 w-full animate-pulse rounded-xl bg-slate-100" />
      <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100" />
    </div>
  );
}

export default function NewTournamentPage() {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link
        href="/tab"
        className="inline-flex min-h-10 items-center text-sm font-semibold text-slate-700 hover:text-slate-950 hover:underline"
      >
        ← Back to OpenTab LK
      </Link>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
          OpenTab LK
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950">
          New Tournament
        </h1>
        <p className="mt-1 text-sm text-slate-700">
          Configure your tournament basics. Teams, draws, and ballots come in a
          later phase.
        </p>

        <div className="mt-6">
          <Suspense fallback={<NewTournamentFallback />}>
            <ProtectedNewTournament />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

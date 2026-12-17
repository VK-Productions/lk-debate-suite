import { Suspense } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { SignOutButton } from "@/components/SignOutButton";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

async function ProfileContent() {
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

  return (
    <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-600">
        Signed In
      </p>
      <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-950">
        Your Profile
      </h1>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          Email address
        </p>
        <p className="mt-1 break-all font-mono text-sm font-medium text-slate-950">
          {user.email ?? "No email on record"}
        </p>
      </div>

      <div className="mt-5">
        <SignOutButton />
      </div>
    </section>
  );
}

function ProfileLoadingFallback() {
  return (
    <section className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
      <p className="text-sm font-medium text-slate-600">
        Checking session...
      </p>
    </section>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<ProfileLoadingFallback />}>
      <ProfileContent />
    </Suspense>
  );
}

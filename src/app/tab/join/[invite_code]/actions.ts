"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export interface JoinTournamentState {
  error: string | null;
}

const INVITE_CODE_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

function escapeLikePattern(value: string): string {
  return value.replace(/[%_\\]/g, "\\$&");
}

export async function registerViaInviteAction(
  _prevState: JoinTournamentState,
  formData: FormData
): Promise<JoinTournamentState> {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return {
      error: "Supabase is not configured. Check .env.local.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const rawCode = String(formData.get("invite_code") ?? "").trim();
  const role = String(formData.get("role") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const institution = String(formData.get("institution") ?? "").trim();

  if (!INVITE_CODE_REGEX.test(rawCode)) {
    return { error: "Invalid invite code." };
  }

  if (role !== "team" && role !== "adjudicator") {
    return { error: "Please choose Team or Adjudicator registration." };
  }

  if (name.length < 2 || name.length > 120) {
    return {
      error:
        role === "team"
          ? "Team name must be between 2 and 120 characters."
          : "Full name must be between 2 and 120 characters.",
    };
  }

  if (institution.length > 120) {
    return {
      error: "Institution name must be 120 characters or fewer.",
    };
  }

  const { data: tournament, error: lookupError } = await supabase
    .from("tournaments")
    .select("id, status, invite_code")
    .ilike("invite_code", escapeLikePattern(rawCode))
    .maybeSingle();

  if (lookupError) {
    return { error: lookupError.message };
  }

  if (!tournament) {
    return { error: "No tournament matches this invite link." };
  }

  if (tournament.status.trim().toLowerCase() !== "open") {
    return {
      error: `Registration is closed (tournament status is "${tournament.status}").`,
    };
  }

  if (role === "team") {
    const { error: insertError } = await supabase.from("teams").insert({
      tournament_id: tournament.id,
      name,
      institution: institution || null,
      created_by: user.id,
    });

    if (insertError) {
      return { error: insertError.message };
    }
  } else {
    const { error: insertError } = await supabase.from("adjudicators").insert({
      tournament_id: tournament.id,
      name,
      institution: institution || null,
      user_id: user.id,
    });

    if (insertError) {
      return { error: insertError.message };
    }
  }

  revalidatePath(`/tab/${tournament.id}`);
  redirect(
    `/tab/${tournament.id}?registered=${role}&name=${encodeURIComponent(name)}`
  );
}

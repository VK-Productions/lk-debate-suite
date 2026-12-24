"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { generateTwoTeamRoundOneDraw } from "@/lib/draw";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  isTwoTeamFormat,
  isValidManageStatus,
  type AdjudicatorRow,
  type TeamRow,
} from "@/lib/tournaments";

export interface ActionFeedbackState {
  error: string | null;
  success: string | null;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isValidUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

async function requireOrganizerContext(tournamentId: string) {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return {
      ok: false as const,
      error: "Supabase is not configured. Check .env.local.",
    };
  }

  if (!isValidUuid(tournamentId)) {
    return { ok: false as const, error: "Invalid tournament ID." };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/login");
  }

  const { data: tournament, error: tError } = await supabase
    .from("tournaments")
    .select("id, organizer_id, format, status")
    .eq("id", tournamentId)
    .maybeSingle();

  if (tError) {
    return { ok: false as const, error: tError.message };
  }

  if (!tournament) {
    return { ok: false as const, error: "Tournament not found." };
  }

  if (tournament.organizer_id !== user.id) {
    return {
      ok: false as const,
      error: "Only the tournament organizer can perform this action.",
    };
  }

  return { ok: true as const, supabase, user, tournament };
}

export async function updateTournamentStatusAction(
  _prevState: ActionFeedbackState,
  formData: FormData
): Promise<ActionFeedbackState> {
  const tournamentId = String(formData.get("tournament_id") ?? "").trim();
  const nextStatus = String(formData.get("status") ?? "").trim();

  if (!isValidManageStatus(nextStatus)) {
    return { error: "Status must be Draft, Open, or Live.", success: null };
  }

  const ctx = await requireOrganizerContext(tournamentId);
  if (!ctx.ok) {
    return { error: ctx.error, success: null };
  }

  const { error } = await ctx.supabase
    .from("tournaments")
    .update({ status: nextStatus })
    .eq("id", tournamentId)
    .eq("organizer_id", ctx.user.id);

  if (error) {
    return { error: error.message, success: null };
  }

  revalidatePath("/tab");
  revalidatePath(`/tab/${tournamentId}`);
  return {
    error: null,
    success: `Tournament status updated to ${nextStatus.toUpperCase()}.`,
  };
}

export async function addTeamAction(
  _prevState: ActionFeedbackState,
  formData: FormData
): Promise<ActionFeedbackState> {
  const tournamentId = String(formData.get("tournament_id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const institution = String(formData.get("institution") ?? "").trim();

  if (name.length < 2 || name.length > 120) {
    return {
      error: "Team name must be between 2 and 120 characters.",
      success: null,
    };
  }

  if (institution.length > 120) {
    return {
      error: "Institution name must be 120 characters or fewer.",
      success: null,
    };
  }

  const ctx = await requireOrganizerContext(tournamentId);
  if (!ctx.ok) {
    return { error: ctx.error, success: null };
  }

  const { error } = await ctx.supabase.from("teams").insert({
    tournament_id: tournamentId,
    name,
    institution: institution || null,
    created_by: ctx.user.id,
  });

  if (error) {
    return { error: error.message, success: null };
  }

  revalidatePath(`/tab/${tournamentId}`);
  return { error: null, success: `Added team "${name}".` };
}

export async function removeTeamAction(
  formData: FormData
): Promise<ActionFeedbackState> {
  const tournamentId = String(formData.get("tournament_id") ?? "").trim();
  const teamId = String(formData.get("team_id") ?? "").trim();

  if (!isValidUuid(teamId)) {
    return { error: "Invalid team ID.", success: null };
  }

  const ctx = await requireOrganizerContext(tournamentId);
  if (!ctx.ok) {
    return { error: ctx.error, success: null };
  }

  const { error } = await ctx.supabase
    .from("teams")
    .delete()
    .eq("id", teamId)
    .eq("tournament_id", tournamentId);

  if (error) {
    return { error: error.message, success: null };
  }

  revalidatePath(`/tab/${tournamentId}`);
  return { error: null, success: "Team removed." };
}

export async function addAdjudicatorAction(
  _prevState: ActionFeedbackState,
  formData: FormData
): Promise<ActionFeedbackState> {
  const tournamentId = String(formData.get("tournament_id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const institution = String(formData.get("institution") ?? "").trim();

  if (name.length < 2 || name.length > 120) {
    return {
      error: "Adjudicator name must be between 2 and 120 characters.",
      success: null,
    };
  }

  if (institution.length > 120) {
    return {
      error: "Institution name must be 120 characters or fewer.",
      success: null,
    };
  }

  const ctx = await requireOrganizerContext(tournamentId);
  if (!ctx.ok) {
    return { error: ctx.error, success: null };
  }

  const { error } = await ctx.supabase.from("adjudicators").insert({
    tournament_id: tournamentId,
    name,
    institution: institution || null,
  });

  if (error) {
    return { error: error.message, success: null };
  }

  revalidatePath(`/tab/${tournamentId}`);
  return { error: null, success: `Added adjudicator "${name}".` };
}

export async function removeAdjudicatorAction(
  formData: FormData
): Promise<ActionFeedbackState> {
  const tournamentId = String(formData.get("tournament_id") ?? "").trim();
  const adjudicatorId = String(formData.get("adjudicator_id") ?? "").trim();

  if (!isValidUuid(adjudicatorId)) {
    return { error: "Invalid adjudicator ID.", success: null };
  }

  const ctx = await requireOrganizerContext(tournamentId);
  if (!ctx.ok) {
    return { error: ctx.error, success: null };
  }

  const { error } = await ctx.supabase
    .from("adjudicators")
    .delete()
    .eq("id", adjudicatorId)
    .eq("tournament_id", tournamentId);

  if (error) {
    return { error: error.message, success: null };
  }

  revalidatePath(`/tab/${tournamentId}`);
  return { error: null, success: "Adjudicator removed." };
}

export async function saveRoundOneMotionAction(
  _prevState: ActionFeedbackState,
  formData: FormData
): Promise<ActionFeedbackState> {
  const tournamentId = String(formData.get("tournament_id") ?? "").trim();
  const motion = String(formData.get("motion") ?? "").trim();
  const infoslide = String(formData.get("infoslide") ?? "").trim();

  if (motion.length > 500) {
    return { error: "Motion must be 500 characters or fewer.", success: null };
  }

  if (infoslide.length > 2000) {
    return {
      error: "Infoslide must be 2000 characters or fewer.",
      success: null,
    };
  }

  const ctx = await requireOrganizerContext(tournamentId);
  if (!ctx.ok) {
    return { error: ctx.error, success: null };
  }

  const { data: existingRound, error: lookupError } = await ctx.supabase
    .from("rounds")
    .select("id")
    .eq("tournament_id", tournamentId)
    .eq("round_number", 1)
    .maybeSingle();

  if (lookupError) {
    return { error: lookupError.message, success: null };
  }

  if (existingRound) {
    const { error: updateError } = await ctx.supabase
      .from("rounds")
      .update({
        motion: motion || null,
        infoslide: infoslide || null,
      })
      .eq("id", existingRound.id)
      .eq("tournament_id", tournamentId);

    if (updateError) {
      return { error: updateError.message, success: null };
    }
  } else {
    const { error: insertError } = await ctx.supabase.from("rounds").insert({
      tournament_id: tournamentId,
      round_number: 1,
      motion: motion || null,
      infoslide: infoslide || null,
    });

    if (insertError) {
      return { error: insertError.message, success: null };
    }
  }

  revalidatePath(`/tab/${tournamentId}`);
  return { error: null, success: "Round 1 motion saved." };
}

export async function generateRoundOneDrawAction(
  _prevState: ActionFeedbackState,
  formData: FormData
): Promise<ActionFeedbackState> {
  const tournamentId = String(formData.get("tournament_id") ?? "").trim();

  const ctx = await requireOrganizerContext(tournamentId);
  if (!ctx.ok) {
    return { error: ctx.error, success: null };
  }

  if (!isTwoTeamFormat(ctx.tournament.format)) {
    return {
      error:
        "Random Round 1 draw currently supports 2-team formats (WSDC, APD, Sinhala Custom). BP draw support comes in Week 3.",
      success: null,
    };
  }

  const [teamsRes, adjRes, roundRes] = await Promise.all([
    ctx.supabase
      .from("teams")
      .select("id, tournament_id, name, institution, created_by, created_at")
      .eq("tournament_id", tournamentId)
      .order("created_at", { ascending: true }),
    ctx.supabase
      .from("adjudicators")
      .select("id, tournament_id, name, institution, user_id, created_at")
      .eq("tournament_id", tournamentId)
      .order("created_at", { ascending: true }),
    ctx.supabase
      .from("rounds")
      .select("id")
      .eq("tournament_id", tournamentId)
      .eq("round_number", 1)
      .maybeSingle(),
  ]);

  if (teamsRes.error) {
    return { error: teamsRes.error.message, success: null };
  }
  if (adjRes.error) {
    return { error: adjRes.error.message, success: null };
  }
  if (roundRes.error) {
    return { error: roundRes.error.message, success: null };
  }

  const teams = (teamsRes.data ?? []) as TeamRow[];
  const adjudicators = (adjRes.data ?? []) as AdjudicatorRow[];

  if (teams.length < 2) {
    return {
      error: "Add at least 2 teams before generating the Round 1 draw.",
      success: null,
    };
  }

  let roundId = roundRes.data?.id as string | undefined;

  if (!roundId) {
    const { data: createdRound, error: createRoundError } = await ctx.supabase
      .from("rounds")
      .insert({
        tournament_id: tournamentId,
        round_number: 1,
      })
      .select("id")
      .single();

    if (createRoundError || !createdRound) {
      return {
        error: createRoundError?.message ?? "Failed to create Round 1.",
        success: null,
      };
    }
    roundId = createdRound.id as string;
  }

  const { matches, byeTeam } = generateTwoTeamRoundOneDraw(teams, adjudicators);

  const { error: deleteError } = await ctx.supabase
    .from("matches")
    .delete()
    .eq("tournament_id", tournamentId)
    .eq("round_id", roundId);

  if (deleteError) {
    return { error: deleteError.message, success: null };
  }

  const rowsToInsert = matches.map((m) => ({
    tournament_id: tournamentId,
    round_id: roundId,
    room_name: m.room_name,
    gov_team_id: m.gov_team_id,
    opp_team_id: m.opp_team_id,
    chair_adjudicator_id: m.chair_adjudicator_id,
  }));

  const { error: insertMatchesError } = await ctx.supabase
    .from("matches")
    .insert(rowsToInsert);

  if (insertMatchesError) {
    return { error: insertMatchesError.message, success: null };
  }

  revalidatePath(`/tab/${tournamentId}`);

  const roomWord = matches.length === 1 ? "room" : "rooms";
  const byeNote = byeTeam
    ? ` Unpaired bye team: ${byeTeam.name}.`
    : "";
  const adjNote =
    adjudicators.length === 0 ? " No adjudicators assigned yet." : "";

  return {
    error: null,
    success: `Round 1 draw generated (${matches.length} ${roomWord}).${byeNote}${adjNote}`,
  };
}

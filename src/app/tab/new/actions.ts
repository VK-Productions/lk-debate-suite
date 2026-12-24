"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSupabaseEnv } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  generateTournamentSlug,
  isValidCreateStatus,
  isValidFormat,
  isValidLanguage,
} from "@/lib/tournaments";

export interface CreateTournamentState {
  error: string | null;
}

export async function createTournamentAction(
  _prevState: CreateTournamentState,
  formData: FormData
): Promise<CreateTournamentState> {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    return {
      error:
        "Supabase credentials are missing. Configure .env.local before creating a tournament.",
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

  const rawName = String(formData.get("name") ?? "").trim();
  const rawFormat = String(formData.get("format") ?? "").trim();
  const rawLanguage = String(formData.get("language") ?? "").trim();
  const rawRounds = String(formData.get("rounds_count") ?? "").trim();
  const rawStatus = String(formData.get("status") ?? "").trim();

  if (rawName.length < 3 || rawName.length > 120) {
    return {
      error: "Tournament name must be between 3 and 120 characters.",
    };
  }

  if (!isValidFormat(rawFormat)) {
    return {
      error: "Please select a valid debate format preset.",
    };
  }

  if (!isValidLanguage(rawLanguage)) {
    return {
      error: "Please select a valid tournament language (EN, SI, or TA).",
    };
  }

  const roundsCount = Number(rawRounds);
  if (
    !rawRounds ||
    !Number.isInteger(roundsCount) ||
    roundsCount < 1 ||
    roundsCount > 12
  ) {
    return {
      error: "Rounds count must be a whole number from 1 to 12.",
    };
  }

  if (!isValidCreateStatus(rawStatus)) {
    return {
      error: "Status must be either Draft or Open.",
    };
  }

  let insertErrorMessage: string | null = null;

  for (let attempt = 0; attempt < 2; attempt++) {
    const suffix = randomBytes(3).toString("hex");
    const slug = generateTournamentSlug(rawName, suffix);

    const { error: insertError } = await supabase.from("tournaments").insert({
      organizer_id: user.id,
      name: rawName,
      slug,
      format: rawFormat,
      language: rawLanguage,
      rounds_count: roundsCount,
      status: rawStatus,
    });

    if (!insertError) {
      insertErrorMessage = null;
      break;
    }

    const isSlugCollision =
      insertError.code === "23505" &&
      insertError.message.toLowerCase().includes("slug");

    if (isSlugCollision && attempt === 0) {
      continue;
    }

    insertErrorMessage = insertError.message;
    break;
  }

  if (insertErrorMessage) {
    return { error: insertErrorMessage };
  }

  revalidatePath("/tab");
  redirect("/tab");
}

import { randomInt } from "node:crypto";
import type { AdjudicatorRow, TeamRow } from "./tournaments";

export interface GeneratedMatch {
  room_name: string;
  gov_team_id: string;
  opp_team_id: string;
  chair_adjudicator_id: string | null;
}

export interface RoundOneDrawResult {
  matches: GeneratedMatch[];
  byeTeam: TeamRow | null;
}

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

/**
 * Generates a random Round 1 pairing for 2-team formats (wsdc, apd, sinhala_custom).
 * Pairs teams Gov vs Opp, labels rooms "Room 1", "Room 2", ..., and distributes
 * available adjudicators as chairs round-robin.
 */
export function generateTwoTeamRoundOneDraw(
  teams: readonly TeamRow[],
  adjudicators: readonly AdjudicatorRow[]
): RoundOneDrawResult {
  const shuffledTeams = shuffle(teams);
  const pairCount = Math.floor(shuffledTeams.length / 2);
  const byeTeam =
    shuffledTeams.length % 2 === 1
      ? shuffledTeams[shuffledTeams.length - 1]
      : null;

  const matches: GeneratedMatch[] = [];

  for (let i = 0; i < pairCount; i++) {
    const govTeam = shuffledTeams[i * 2];
    const oppTeam = shuffledTeams[i * 2 + 1];
    const chair =
      adjudicators.length > 0
        ? adjudicators[i % adjudicators.length]
        : null;

    matches.push({
      room_name: `Room ${i + 1}`,
      gov_team_id: govTeam.id,
      opp_team_id: oppTeam.id,
      chair_adjudicator_id: chair ? chair.id : null,
    });
  }

  return { matches, byeTeam };
}

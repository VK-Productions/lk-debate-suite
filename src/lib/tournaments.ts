export type TournamentFormat = "wsdc" | "bp" | "apd" | "sinhala_custom";
export type TournamentLanguage = "en" | "si" | "ta";
export type TournamentCreateStatus = "draft" | "open";
export type TournamentManageStatus = "draft" | "open" | "live";

export interface TournamentRow {
  id: string;
  organizer_id: string;
  name: string;
  slug: string;
  format: string;
  language: string;
  rounds_count: number;
  status: string;
  invite_code: string | null;
  created_at: string;
}

export interface TeamRow {
  id: string;
  tournament_id: string;
  name: string;
  institution: string | null;
  created_by: string | null;
  created_at: string;
}

export interface AdjudicatorRow {
  id: string;
  tournament_id: string;
  name: string;
  institution: string | null;
  user_id: string | null;
  created_at: string;
}

export interface RoundRow {
  id: string;
  tournament_id: string;
  round_number: number;
  motion: string | null;
  infoslide: string | null;
  status: string | null;
  created_at: string;
}

export interface MatchRow {
  id: string;
  tournament_id: string;
  round_id: string;
  room_name: string;
  gov_team_id: string | null;
  opp_team_id: string | null;
  chair_adjudicator_id: string | null;
  created_at: string;
}

export interface FormatOption {
  value: TournamentFormat;
  label: string;
  badge: string;
  helper: string;
}

export const FORMAT_OPTIONS: readonly FormatOption[] = [
  {
    value: "wsdc",
    label: "World Schools (WSDC)",
    badge: "WSDC",
    helper: "3v3 teams with 8-minute substantive speeches and 4-minute replies.",
  },
  {
    value: "bp",
    label: "British Parliamentary (BP)",
    badge: "BP",
    helper: "Four teams of two (OG, OO, CG, CO) competing in every room.",
  },
  {
    value: "apd",
    label: "Asian Parliamentary (APD)",
    badge: "APD",
    helper: "3v3 Government vs. Opposition with POIs and reply speeches.",
  },
  {
    value: "sinhala_custom",
    label: "Sinhala Custom",
    badge: "Sinhala Custom",
    helper: "Flexible Sri Lankan school or university format for Sinhala rounds.",
  },
] as const;

export interface LanguageOption {
  value: TournamentLanguage;
  badge: string;
  label: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { value: "en", badge: "EN", label: "English" },
  { value: "si", badge: "SI", label: "සිංහල" },
  { value: "ta", badge: "TA", label: "தமிழ்" },
] as const;

export interface StatusOption {
  value: TournamentCreateStatus;
  label: string;
  helper: string;
}

export const CREATE_STATUS_OPTIONS: readonly StatusOption[] = [
  {
    value: "draft",
    label: "Draft",
    helper: "Private setup mode — visible only to you.",
  },
  {
    value: "open",
    label: "Open",
    helper: "Published under Open / Live Tournaments.",
  },
] as const;

export const MANAGE_STATUS_OPTIONS: readonly {
  value: TournamentManageStatus;
  label: string;
}[] = [
  { value: "draft", label: "Draft" },
  { value: "open", label: "Open" },
  { value: "live", label: "Live" },
] as const;

const TWO_TEAM_FORMATS = new Set<string>(["wsdc", "apd", "sinhala_custom"]);

const VALID_FORMATS = new Set<string>(FORMAT_OPTIONS.map((o) => o.value));
const VALID_LANGUAGES = new Set<string>(LANGUAGE_OPTIONS.map((o) => o.value));
const VALID_CREATE_STATUSES = new Set<string>(
  CREATE_STATUS_OPTIONS.map((o) => o.value)
);
const VALID_MANAGE_STATUSES = new Set<string>(
  MANAGE_STATUS_OPTIONS.map((o) => o.value)
);
const OPEN_LIVE_STATUSES = new Set([
  "open",
  "live",
  "in_progress",
  "active",
]);

export function isValidFormat(value: string): value is TournamentFormat {
  return VALID_FORMATS.has(value);
}

export function isTwoTeamFormat(format: string): boolean {
  return TWO_TEAM_FORMATS.has(format.trim().toLowerCase());
}

export function isValidLanguage(value: string): value is TournamentLanguage {
  return VALID_LANGUAGES.has(value);
}

export function isValidCreateStatus(
  value: string
): value is TournamentCreateStatus {
  return VALID_CREATE_STATUSES.has(value);
}

export function isValidManageStatus(
  value: string
): value is TournamentManageStatus {
  return VALID_MANAGE_STATUSES.has(value);
}

export function isOpenOrLiveStatus(status: string): boolean {
  return OPEN_LIVE_STATUSES.has(status.trim().toLowerCase());
}

export function getFormatBadgeLabel(format: string): string {
  const match = FORMAT_OPTIONS.find((opt) => opt.value === format);
  if (match) return match.badge;
  return format.replaceAll("_", " ").toUpperCase();
}

export function getLanguageBadgeLabel(language: string): string {
  const match = LANGUAGE_OPTIONS.find((opt) => opt.value === language);
  if (match) return match.badge;
  return language.toUpperCase();
}

export function getStatusMeta(status: string): {
  label: string;
  className: string;
} {
  switch (status.trim().toLowerCase()) {
    case "draft":
      return {
        label: "Draft",
        className: "border-slate-300 bg-slate-100 text-slate-700",
      };
    case "open":
      return {
        label: "Open",
        className: "border-emerald-300 bg-emerald-50 text-emerald-900",
      };
    case "live":
    case "in_progress":
    case "active":
      return {
        label: "Live",
        className: "border-amber-300 bg-amber-50 text-amber-950",
      };
    case "completed":
    case "closed":
      return {
        label: "Completed",
        className: "border-slate-300 bg-slate-200 text-slate-800",
      };
    default: {
      const normalized = status.replaceAll("_", " ");
      const label = normalized
        ? normalized.charAt(0).toUpperCase() + normalized.slice(1)
        : "Unknown";
      return {
        label,
        className: "border-slate-300 bg-slate-100 text-slate-700",
      };
    }
  }
}

export function generateTournamentSlug(name: string, suffix: string): string {
  const cleanSuffix = suffix
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .slice(0, 8);

  const asciiBase = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
    .replace(/-+$/g, "");

  const base = asciiBase || "tournament";
  return cleanSuffix ? `${base}-${cleanSuffix}` : base;
}

import type {
  AlbumState,
  Sticker,
  StickerCategory,
  Section,
  Group,
  Team,
  AlbumMeta
} from "./types";
import { SCHEMA_VERSION } from "./storage";
import verified from "../data/seed.verified.json";
import unverified from "../data/seed.unverified.json";

interface IntroSlotTemplate {
  slot: number;
  category: string;
  guess: string;
}
interface TeamSlotTemplate {
  slot: number;
  category: string;
  guess: string;
}

function nowIso(): string {
  return new Date().toISOString();
}

function makeStickerId(prefix: string, n: number): string {
  return `${prefix}-${String(n).padStart(2, "0")}`;
}

function categoryOf(raw: string): StickerCategory {
  const allowed: StickerCategory[] = [
    "player",
    "team-photo",
    "badge",
    "stadium",
    "history",
    "calendar",
    "extra",
    "promo",
    "intro",
    "unknown"
  ];
  return (allowed as string[]).includes(raw) ? (raw as StickerCategory) : "unknown";
}

/**
 * Builds the full 980-sticker dataset from the verified structural data
 * and the unverified placeholder templates. All player names remain
 * placeholders flagged `verified: false` until Panini publishes the
 * official checklist; replacing the name then is purely a data swap.
 */
export function buildInitialState(): AlbumState {
  const ts = nowIso();

  const meta: AlbumMeta = verified.album as AlbumMeta;
  const sections: Section[] = verified.sections as Section[];
  const groups: Group[] = verified.groups as Group[];
  const teams: Team[] = verified.teams as Team[];

  const introTemplate = unverified.intro_slot_template as IntroSlotTemplate[];
  const teamTemplate = unverified.team_slot_template as TeamSlotTemplate[];

  const stickers: Sticker[] = [];

  // 1) Intro section: FWK 00..20 (21 slots)
  for (const slot of introTemplate) {
    const id = makeStickerId("FWK", slot.slot);
    stickers.push({
      id,
      displayCode: `FWK ${String(slot.slot).padStart(2, "0")}`,
      title: slot.guess,
      team: null,
      section: "intro",
      category: categoryOf(slot.category),
      verified: false,
      sourceType: "structural-inference",
      collected: false,
      createdAt: ts,
      updatedAt: ts,
      note: "[Unverified] Slot inferido del patrón histórico Panini."
    });
  }

  // 2) Team sections: 48 × 20
  for (const team of teams) {
    for (const slot of teamTemplate) {
      const id = makeStickerId(team.code, slot.slot);
      const isStructuralVerified = slot.category === "badge" || slot.category === "team-photo";
      stickers.push({
        id,
        displayCode: `${team.code} ${slot.slot}`,
        title: slot.guess,
        team: team.code,
        section: `team:${team.code}`,
        category: categoryOf(slot.category),
        verified: false, // even badges aren't "verified" because we lack the official ID
        sourceType: "structural-inference",
        collected: false,
        createdAt: ts,
        updatedAt: ts,
        note: isStructuralVerified
          ? "Slot estructural confirmado (badge/team photo). Imagen oficial pendiente."
          : "[Unverified] Nombre real del jugador pendiente de checklist oficial Panini."
      });
    }
  }

  return {
    albumName: "Mi álbum WC26",
    meta,
    sections,
    groups,
    teams,
    stickers,
    schemaVersion: SCHEMA_VERSION,
    lastSavedAt: ts
  };
}

/** Stickers eliminados del álbum: se purgan silenciosamente sin tocar otros datos. */
const REMOVED_STICKER_IDS = new Set(["FWK-20"]);

function purgeLegacyStickers(state: AlbumState): AlbumState {
  const filtered = state.stickers.filter((s) => !REMOVED_STICKER_IDS.has(s.id));
  if (filtered.length === state.stickers.length) return state;
  return { ...state, stickers: filtered };
}

/**
 * Migra estado antiguo (INT-XX intro, slot 2 = team-photo) al nuevo schema
 * (FWK-00..19 intro, slot 13 = team-photo, slot 2..12 = jugadores 1..11).
 * Preserva el `collected` + `updatedAt` del usuario remapeando por slot.
 */
export function migrateState(oldState: AlbumState): AlbumState {
  const hasIntro   = oldState.stickers.some((s) => s.id.startsWith("INT-"));
  const hasFwk     = oldState.stickers.some((s) => s.id.startsWith("FWK-"));
  const hasFwk00   = oldState.stickers.some((s) => s.id === "FWK-00");
  const oldTeamPhotoAtSlot2 = oldState.stickers.some(
    (s) => s.team && s.category === "team-photo" && s.id.endsWith("-02")
  );

  if (!hasIntro && hasFwk && hasFwk00 && !oldTeamPhotoAtSlot2) {
    // Already on new schema — only purge removed stickers
    return purgeLegacyStickers(oldState);
  }

  const fresh = buildInitialState();
  const freshById = new Map(fresh.stickers.map((s) => [s.id, { ...s }]));

  for (const oldS of oldState.stickers) {
    if (!oldS.collected) continue;

    let newId: string | null = null;

    if (oldS.id.startsWith("INT-")) {
      const slotStr = oldS.id.substring(4);
      newId = `FWK-${slotStr}`;
    } else if (oldS.team) {
      const slotMatch = oldS.id.match(/-(\d+)$/);
      if (slotMatch) {
        const slotNum = parseInt(slotMatch[1], 10);
        let newSlotNum = slotNum;
        if (slotNum === 2)                         newSlotNum = 13;
        else if (slotNum >= 3 && slotNum <= 13)    newSlotNum = slotNum - 1;
        const prefix = oldS.id.substring(0, oldS.id.length - slotMatch[0].length);
        newId = `${prefix}-${String(newSlotNum).padStart(2, "0")}`;
      }
    } else {
      newId = oldS.id;
    }

    if (newId && freshById.has(newId)) {
      const curr = freshById.get(newId)!;
      freshById.set(newId, {
        ...curr,
        collected: true,
        updatedAt: oldS.updatedAt || curr.updatedAt,
      });
    }
  }

  // Preserve custom extras (not in fresh template, not intro, not team-slot stickers)
  const extras = oldState.stickers.filter((s) => {
    if (s.id.startsWith("INT-") || s.id.startsWith("FWK-")) return false;
    if (s.team) {
      const slotMatch = s.id.match(/-(\d+)$/);
      if (slotMatch) return false;
    }
    return !freshById.has(s.id);
  });

  return purgeLegacyStickers({
    ...fresh,
    albumName: oldState.albumName ?? fresh.albumName,
    notes: oldState.notes ?? [],
    stickers: [...freshById.values(), ...extras],
    lastSavedAt: oldState.lastSavedAt ?? fresh.lastSavedAt,
  });
}

// ----- Selectors / helpers (pure) -----

export interface ProgressSummary {
  total: number;
  collected: number;
  missing: number;
  pct: number;
}

export function summarize(stickers: Sticker[]): ProgressSummary {
  const total = stickers.length;
  const collected = stickers.reduce((acc, s) => acc + (s.collected ? 1 : 0), 0);
  const missing = total - collected;
  const pct = total === 0 ? 0 : Math.round((collected / total) * 100);
  return { total, collected, missing, pct };
}

export interface SectionProgress {
  key: string;
  label: string;
  team?: Team;
  group?: string;
  summary: ProgressSummary;
}

export function progressByTeam(state: AlbumState): SectionProgress[] {
  return state.teams.map((team) => {
    const ts = state.stickers.filter((s) => s.team === team.code);
    return {
      key: `team:${team.code}`,
      label: team.name,
      team,
      group: team.group,
      summary: summarize(ts)
    };
  });
}

export function progressByGroup(state: AlbumState): SectionProgress[] {
  return state.groups.map((g) => {
    const codes = new Set(g.teams);
    const ts = state.stickers.filter((s) => s.team && codes.has(s.team));
    return {
      key: `group:${g.id}`,
      label: `Grupo ${g.id}`,
      group: g.id,
      summary: summarize(ts)
    };
  });
}

export function progressIntro(state: AlbumState): SectionProgress {
  const ts = state.stickers.filter((s) => s.section === "intro");
  return {
    key: "intro",
    label: "Introducción y Especiales",
    summary: summarize(ts)
  };
}

/** Teams that are 1, 2 or 3 stickers away from completion. */
export function nearComplete(state: AlbumState, threshold = 3): SectionProgress[] {
  return progressByTeam(state)
    .filter((p) => p.summary.missing > 0 && p.summary.missing <= threshold)
    .sort((a, b) => a.summary.missing - b.summary.missing);
}

/** Cantidad de naciones con al menos un sticker pegado. */
export function nationsStartedCount(state: AlbumState): number {
  return progressByTeam(state).filter((p) => p.summary.collected > 0).length;
}

/** Cantidad de naciones 100% completas. */
export function nationsCompleteCount(state: AlbumState): number {
  return progressByTeam(state).filter(
    (p) => p.summary.total > 0 && p.summary.collected === p.summary.total
  ).length;
}

export function recentlyCollected(state: AlbumState, n = 5): Sticker[] {
  return [...state.stickers]
    .filter((s) => s.collected)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
    .slice(0, n);
}

/**
 * Descripción amigable derivada del tipo de figurita, sin depender del
 * `title` placeholder generado desde el template. No modifica datos guardados.
 */
export function stickerDescription(sticker: Sticker, teamName?: string): string {
  if (sticker.section === "intro" || sticker.id.startsWith("FWK-")) {
    return "Especial";
  }
  if (sticker.category === "badge") {
    return "Escudo";
  }
  if (sticker.category === "team-photo") {
    return teamName ? `Escudo y ${teamName}` : "Escudo y equipo";
  }
  if (sticker.category === "player") {
    return "Jugador";
  }
  return sticker.title;
}

/** Cantidad de repetidas (copias extras más allá de la del álbum). */
export function duplicateCount(sticker: Sticker): number {
  return Math.max(0, sticker.duplicates ?? 0);
}

/** Cantidad TOTAL de copias que el usuario posee (la del álbum + repetidas). */
export function effectiveCount(sticker: Sticker): number {
  return (sticker.collected ? 1 : 0) + duplicateCount(sticker);
}

export interface DuplicateEntry {
  sticker: Sticker;
  team?: Team;
  count: number; // repetidas (>=1)
}

/** Lista de stickers con repetidas (ordenada por displayCode alfabético). */
export function listDuplicates(state: AlbumState): DuplicateEntry[] {
  const teamByCode = new Map(state.teams.map((t) => [t.code, t]));
  const out: DuplicateEntry[] = [];
  for (const s of state.stickers) {
    const dup = duplicateCount(s);
    if (dup > 0) {
      out.push({
        sticker: s,
        team: s.team ? teamByCode.get(s.team) : undefined,
        count: dup,
      });
    }
  }
  out.sort((a, b) => a.sticker.displayCode.localeCompare(b.sticker.displayCode, "es"));
  return out;
}

/** Search by sticker number only (id or displayCode). */
export function searchStickers(state: AlbumState, q: string): Sticker[] {
  const query = q.trim().toLowerCase();
  if (!query) return [];
  return state.stickers.filter((s) => {
    if (s.id.toLowerCase().includes(query)) return true;
    if (s.displayCode.toLowerCase().includes(query)) return true;
    return false;
  });
}

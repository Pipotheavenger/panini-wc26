import type { AlbumState } from "./types";

const STORAGE_KEY = "panini-wc26-tracker:v1";
export const SCHEMA_VERSION = 2;

export function loadState(): AlbumState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AlbumState;
    if (parsed.schemaVersion !== SCHEMA_VERSION) {
      // Future: add migrations. For now, accept silently if shape matches.
    }
    return parsed;
  } catch (err) {
    console.warn("[storage] failed to load state", err);
    return null;
  }
}

/** Guarda en localStorage actualizando lastSavedAt al momento actual. */
export function saveState(state: AlbumState): void {
  try {
    const toSave: AlbumState = { ...state, lastSavedAt: new Date().toISOString() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (err) {
    console.error("[storage] failed to save state", err);
  }
}

/** Guarda en localStorage preservando el lastSavedAt original (para datos de la nube). */
export function saveStateExact(state: AlbumState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error("[storage] failed to save state", err);
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.error("[storage] failed to clear state", err);
  }
}

export function exportToJson(state: AlbumState): string {
  return JSON.stringify(state, null, 2);
}

export interface ImportResult {
  ok: boolean;
  error?: string;
  state?: AlbumState;
}

export function importFromJson(raw: string): ImportResult {
  try {
    const parsed = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) {
      return { ok: false, error: "JSON inválido: raíz no es objeto." };
    }
    if (!Array.isArray(parsed.stickers)) {
      return { ok: false, error: "Falta el arreglo `stickers`." };
    }
    if (!parsed.meta || typeof parsed.meta !== "object") {
      return { ok: false, error: "Falta `meta` del álbum." };
    }
    return { ok: true, state: parsed as AlbumState };
  } catch (err) {
    return { ok: false, error: `JSON malformado: ${(err as Error).message}` };
  }
}

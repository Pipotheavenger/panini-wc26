export type StickerCategory =
  | "player"
  | "team-photo"
  | "badge"
  | "stadium"
  | "history"
  | "calendar"
  | "extra"
  | "promo"
  | "intro"
  | "unknown";

export type SourceType = "official" | "secondary" | "structural-inference";

export interface Sticker {
  id: string;
  displayCode: string;
  title: string;
  team: string | null;
  section: string;
  category: StickerCategory;
  verified: boolean;
  sourceType: SourceType;
  collected: boolean;
  /** Cantidad de REPETIDAS (copias extras más allá de la del álbum).
   *  Total de copias = (collected ? 1 : 0) + (duplicates ?? 0).
   *  Undefined en datos legacy: se infiere como 0. */
  duplicates?: number;
  createdAt: string;
  updatedAt: string;
  note?: string;
}

export interface Team {
  code: string;
  name: string;
  group: string;
  verified?: boolean;
}

export interface Group {
  id: string;
  teams: string[];
}

export interface Section {
  id: string;
  title: string;
  expectedCount: number;
  verified: boolean;
  note?: string;
}

export interface AlbumMeta {
  name: string;
  publisher: string;
  totalStickers: number;
  totalPages?: number;
  verified: boolean;
  source: SourceType;
  specialFoilStickers?: number;
  notes?: string[];
}

export interface AlbumState {
  albumName: string; // user-editable
  meta: AlbumMeta;
  sections: Section[];
  groups: Group[];
  teams: Team[];
  stickers: Sticker[];
  notes?: Note[];
  schemaVersion: number;
  lastSavedAt: string;
}

export interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export type Tab = "home" | "search" | "catalog" | "notes" | "settings";

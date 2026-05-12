import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AlbumState, Note, Sticker } from "../lib/types";
import { loadState, saveState, saveStateExact } from "../lib/storage";
import { buildInitialState, migrateState } from "../lib/stickerEngine";
import { pullFromCloud, pushToCloud } from "../lib/cloud";

export type SyncStatus = "idle" | "syncing" | "synced" | "error";

export interface UseAlbum {
  state: AlbumState;
  syncStatus: SyncStatus;
  lastSynced: string | null;
  forceSync: () => void;
  setAlbumName: (name: string) => void;
  toggleCollected: (id: string) => void;
  setCollected: (id: string, collected: boolean) => void;
  /** Marca como coleccionado con 1 copia (no toca duplicates si ya tiene >=1). */
  markCollected: (id: string) => void;
  /** Borra completamente: collected=false, duplicates=0. */
  unmarkCollected: (id: string) => void;
  /** Suma 1 copia (mínimo deja en 1 + collected=true). */
  incDuplicate: (id: string) => void;
  /** Resta 1 copia. Si llega a 0, también deja collected=false. */
  decDuplicate: (id: string) => void;
  /** Pone duplicates=0 en todos los stickers, preservando `collected`. */
  resetDuplicates: () => void;
  resetAll: () => void;
  replaceState: (next: AlbumState) => void;
  addExtraSticker: (input: Omit<Sticker, "createdAt" | "updatedAt">) => void;
  removeSticker: (id: string) => void;
  addNote: (input: { title: string; body: string }) => string;
  updateNote: (id: string, patch: { title: string; body: string }) => void;
  deleteNote: (id: string) => void;
}

const PUSH_DEBOUNCE_MS = 2500;

export function useAlbum(): UseAlbum {
  const [state, setState] = useState<AlbumState>(() => {
    const loaded = loadState();
    const base = loaded ? migrateState(loaded) : buildInitialState();
    if (loaded && base !== loaded) {
      // Persist migration result so we don't re-run it every mount
      saveStateExact({ ...base, lastSavedAt: new Date().toISOString() });
    }
    return { ...base, notes: base.notes ?? [] };
  });

  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [lastSynced, setLastSynced]  = useState<string | null>(null);

  const pushTimer      = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFirstRender  = useRef(true);   // skip pushing the initial localStorage load
  const skipNextPush   = useRef(false);  // skip pushing state we just got from the cloud

  // ── Al montar: traer nube — la nube siempre es source of truth ─
  useEffect(() => {
    setSyncStatus("syncing");
    pullFromCloud()
      .then((cloud) => {
        if (cloud) {
          // Cloud always wins — migrate if needed, overwrite local.
          // If migration was a no-op, skip the re-push; if it changed state, push the upgraded version up.
          const migrated = migrateState(cloud);
          const cloudWasMigrated = migrated !== cloud;
          skipNextPush.current = !cloudWasMigrated;
          saveStateExact(migrated);
          setState({ ...migrated, notes: migrated.notes ?? [] });
        } else {
          // No cloud data yet — push local so the first device seeds it
          const local = loadState();
          if (local) {
            pushToCloud({ ...local, lastSavedAt: new Date().toISOString() })
              .catch(console.error);
          }
        }
        setSyncStatus("synced");
        setLastSynced(new Date().toISOString());
      })
      .catch(() => setSyncStatus("error"));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── En cada cambio de estado ───────────────────────────────────
  useEffect(() => {
    // 1. Skip del render inicial (carga desde localStorage)
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // 2. Skip cuando el estado viene de la nube (ya está en localStorage con saveStateExact)
    if (skipNextPush.current) {
      skipNextPush.current = false;
      return;
    }

    // 3. Cambio del usuario: guardar local con timestamp fresco + push con debounce
    const now = new Date().toISOString();
    saveState({ ...state, lastSavedAt: now });

    if (pushTimer.current) clearTimeout(pushTimer.current);
    setSyncStatus("syncing");

    pushTimer.current = setTimeout(() => {
      // Pushear con el timestamp del momento del push
      pushToCloud({ ...state, lastSavedAt: new Date().toISOString() })
        .then(() => {
          setSyncStatus("synced");
          setLastSynced(new Date().toISOString());
        })
        .catch(() => setSyncStatus("error"));
    }, PUSH_DEBOUNCE_MS);
  }, [state]);

  // ── Sync manual ────────────────────────────────────────────────
  const forceSync = useCallback(() => {
    if (pushTimer.current) clearTimeout(pushTimer.current);
    setSyncStatus("syncing");
    pushToCloud({ ...state, lastSavedAt: new Date().toISOString() })
      .then(() => {
        setSyncStatus("synced");
        setLastSynced(new Date().toISOString());
      })
      .catch(() => setSyncStatus("error"));
  }, [state]);

  // ── Mutaciones ─────────────────────────────────────────────────
  const setAlbumName = useCallback((name: string) => {
    setState((prev) => ({ ...prev, albumName: name }));
  }, []);

  const setCollected = useCallback((id: string, collected: boolean) => {
    setState((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) =>
        s.id === id ? { ...s, collected, updatedAt: new Date().toISOString() } : s
      ),
    }));
  }, []);

  const toggleCollected = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) =>
        s.id === id
          ? { ...s, collected: !s.collected, updatedAt: new Date().toISOString() }
          : s
      ),
    }));
  }, []);

  // Semántica: `duplicates` = cantidad de REPETIDAS (extras más allá de la del álbum).
  // Total de copias = (collected ? 1 : 0) + (duplicates ?? 0).

  const markCollected = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) =>
        s.id === id
          ? {
              ...s,
              collected: true,
              // Preserva repetidas existentes; si no había, deja 0.
              duplicates: s.duplicates ?? 0,
              updatedAt: new Date().toISOString(),
            }
          : s
      ),
    }));
  }, []);

  const unmarkCollected = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) =>
        s.id === id
          ? { ...s, collected: false, duplicates: 0, updatedAt: new Date().toISOString() }
          : s
      ),
    }));
  }, []);

  const incDuplicate = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) => {
        if (s.id !== id) return s;
        const current = s.duplicates ?? 0;
        return {
          ...s,
          // Tener una repetida implica tener al menos la del álbum.
          collected: true,
          duplicates: current + 1,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const decDuplicate = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) => {
        if (s.id !== id) return s;
        const current = s.duplicates ?? 0;
        if (current > 0) {
          // Bajamos repetidas; la del álbum se conserva.
          return {
            ...s,
            duplicates: current - 1,
            updatedAt: new Date().toISOString(),
          };
        }
        // Sin repetidas: quitar la última copia desmarca el sticker.
        return {
          ...s,
          collected: false,
          duplicates: 0,
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
  }, []);

  const resetDuplicates = useCallback(() => {
    setState((prev) => {
      const ts = new Date().toISOString();
      return {
        ...prev,
        stickers: prev.stickers.map((s) =>
          (s.duplicates ?? 0) > 0
            ? { ...s, duplicates: 0, updatedAt: ts }
            : s
        ),
      };
    });
  }, []);

  const resetAll = useCallback(() => {
    setState({ ...buildInitialState(), notes: [] });
  }, []);

  const replaceState = useCallback((next: AlbumState) => {
    setState({ ...next, notes: next.notes ?? [] });
  }, []);

  const addExtraSticker = useCallback(
    (input: Omit<Sticker, "createdAt" | "updatedAt">) => {
      const ts = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        stickers: [...prev.stickers, { ...input, createdAt: ts, updatedAt: ts }],
      }));
    },
    []
  );

  const removeSticker = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== id),
    }));
  }, []);

  const addNote = useCallback((input: { title: string; body: string }): string => {
    const ts = new Date().toISOString();
    const id = `note-${Date.now()}`;
    const note: Note = { id, ...input, createdAt: ts, updatedAt: ts };
    setState((prev) => ({ ...prev, notes: [note, ...(prev.notes ?? [])] }));
    return id;
  }, []);

  const updateNote = useCallback(
    (id: string, patch: { title: string; body: string }) => {
      const ts = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        notes: (prev.notes ?? []).map((n) =>
          n.id === id ? { ...n, ...patch, updatedAt: ts } : n
        ),
      }));
    },
    []
  );

  const deleteNote = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notes: (prev.notes ?? []).filter((n) => n.id !== id),
    }));
  }, []);

  return useMemo(
    () => ({
      state,
      syncStatus,
      lastSynced,
      forceSync,
      setAlbumName,
      toggleCollected,
      setCollected,
      markCollected,
      unmarkCollected,
      incDuplicate,
      decDuplicate,
      resetDuplicates,
      resetAll,
      replaceState,
      addExtraSticker,
      removeSticker,
      addNote,
      updateNote,
      deleteNote,
    }),
    [
      state, syncStatus, lastSynced, forceSync,
      setAlbumName, toggleCollected, setCollected,
      markCollected, unmarkCollected, incDuplicate, decDuplicate,
      resetDuplicates, resetAll, replaceState,
      addExtraSticker, removeSticker, addNote, updateNote, deleteNote,
    ]
  );
}

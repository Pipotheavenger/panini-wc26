import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Tab } from "./lib/types";
import { useAlbum } from "./hooks/useAlbum";
import { effectiveCount, stickerDescription } from "./lib/stickerEngine";
import { BottomNav } from "./components/BottomNav";
import { ConfirmModal } from "./components/ConfirmModal";
import { CelebrationOverlay } from "./components/CelebrationOverlay";
import { HomeScreen } from "./screens/HomeScreen";
import { SearchScreen } from "./screens/SearchScreen";
import { CatalogScreen } from "./screens/CatalogScreen";
import { DuplicatesScreen } from "./screens/DuplicatesScreen";
import { SettingsScreen } from "./screens/SettingsScreen";

type PendingAction =
  | { kind: "unmark"; id: string }
  | { kind: "dec"; id: string }
  | { kind: "reset-dupes" };

export default function App() {
  const album = useAlbum();
  const [tab, setTab] = useState<Tab>("home");
  const [pending, setPending] = useState<PendingAction | null>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem("wc26-theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  function toggleDark() {
    setIsDark((prev) => {
      const next = !prev;
      localStorage.setItem("wc26-theme", next ? "dark" : "light");
      return next;
    });
  }

  const stickersById = useMemo(
    () => new Map(album.state.stickers.map((s) => [s.id, s])),
    [album.state.stickers]
  );

  // ── Detección de álbum completo ──────────────────
  const [showCelebration, setShowCelebration] = useState(false);
  const prevCollectedRef = useRef<number | null>(null);

  const collectedCount = useMemo(
    () => album.state.stickers.filter((s) => s.collected).length,
    [album.state.stickers]
  );
  const totalCount = album.state.stickers.length;

  useEffect(() => {
    const prev = prevCollectedRef.current;
    if (
      prev !== null &&
      prev < totalCount &&
      collectedCount === totalCount &&
      totalCount > 0
    ) {
      setShowCelebration(true);
    }
    prevCollectedRef.current = collectedCount;
  }, [collectedCount, totalCount]);

  /** Click en cualquier zona del card que no sea + ni −. */
  const requestToggle = useCallback(
    (id: string) => {
      const sticker = stickersById.get(id);
      if (!sticker) return;
      if (sticker.collected || effectiveCount(sticker) > 0) {
        setPending({ kind: "unmark", id });
      } else {
        album.markCollected(id);
      }
    },
    [stickersById, album]
  );

  /** Click en + : suma una copia. */
  const requestInc = useCallback(
    (id: string) => album.incDuplicate(id),
    [album]
  );

  /** Click en − : abre modal de seguridad. */
  const requestDec = useCallback(
    (id: string) => setPending({ kind: "dec", id }),
    []
  );

  const requestResetDuplicates = useCallback(
    () => setPending({ kind: "reset-dupes" }),
    []
  );

  const dupesSummary = useMemo(() => {
    let unique = 0;
    let total = 0;
    for (const s of album.state.stickers) {
      const d = s.duplicates ?? 0;
      if (d > 0) {
        unique += 1;
        total  += d;
      }
    }
    return { unique, total };
  }, [album.state.stickers]);

  const pendingSticker =
    pending && pending.kind !== "reset-dupes"
      ? stickersById.get(pending.id)
      : undefined;
  const pendingTeam = pendingSticker?.team
    ? album.state.teams.find((t) => t.code === pendingSticker.team)
    : undefined;
  const pendingCount = pendingSticker ? effectiveCount(pendingSticker) : 0;

  const modalCopy = (() => {
    if (!pending) {
      return { title: "", message: "", confirmLabel: "" };
    }
    if (pending.kind === "reset-dupes") {
      return {
        title: "¿Resetear repetidas?",
        message:
          dupesSummary.unique === 0
            ? "No tenés repetidas para resetear."
            : `Vas a poner en x1 las ${dupesSummary.unique} figurita${dupesSummary.unique === 1 ? "" : "s"} con repetidas (${dupesSummary.total} rep${dupesSummary.total === 1 ? "" : "s"} en total). Las figuritas pegadas se conservan.`,
        confirmLabel: "Sí, resetear",
      };
    }
    if (!pendingSticker) {
      return { title: "", message: "", confirmLabel: "" };
    }
    const codeLabel = `${pendingSticker.displayCode}${
      pendingTeam ? ` · ${pendingTeam.name}` : ""
    }`;
    if (pending.kind === "unmark") {
      return {
        title: "¿Desmarcar este sticker?",
        message: `Vas a quitar "${codeLabel}" de tu colección${
          pendingCount > 1 ? ` (incluyendo ${pendingCount - 1} repetida${pendingCount - 1 === 1 ? "" : "s"})` : ""
        }.`,
        confirmLabel: "Sí, desmarcar",
      };
    }
    // dec
    if (pendingCount <= 1) {
      return {
        title: "¿Eliminar la última copia?",
        message: `"${codeLabel}" quedará marcada como NO la tengo.`,
        confirmLabel: "Sí, eliminar",
      };
    }
    return {
      title: "¿Quitar una repetida?",
      message: `"${codeLabel}" pasará de ${pendingCount} a ${pendingCount - 1} copia${pendingCount - 1 === 1 ? "" : "s"}.`,
      confirmLabel: "Sí, quitar 1",
    };
  })();

  function confirmPending() {
    if (!pending) return;
    if (pending.kind === "unmark") {
      album.unmarkCollected(pending.id);
    } else if (pending.kind === "dec") {
      album.decDuplicate(pending.id);
    } else if (pending.kind === "reset-dupes") {
      album.resetDuplicates();
    }
    setPending(null);
  }

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-cream-200 dark:bg-dark-900 text-ink dark:text-gray-100 transition-colors duration-250">
        <div className="mx-auto flex min-h-screen max-w-md flex-col">
          <main
            className="flex-1 px-4 pb-36 pt-6"
            style={{ paddingTop: "calc(env(safe-area-inset-top) + 1.5rem)" }}
          >
            {tab === "home" && (
              <HomeScreen
                state={album.state}
                setAlbumName={album.setAlbumName}
                toggleCollected={requestToggle}
                goTo={setTab}
                isDark={isDark}
              />
            )}
            {tab === "search" && (
              <SearchScreen
                state={album.state}
                toggleCollected={requestToggle}
                onInc={requestInc}
                onDec={requestDec}
              />
            )}
            {tab === "catalog" && (
              <CatalogScreen
                state={album.state}
                toggleCollected={requestToggle}
                onInc={requestInc}
                onDec={requestDec}
              />
            )}
            {tab === "notes" && (
              <DuplicatesScreen
                state={album.state}
                toggleCollected={requestToggle}
                onInc={requestInc}
                onDec={requestDec}
                resetDuplicates={requestResetDuplicates}
              />
            )}
            {tab === "settings" && (
              <SettingsScreen
                state={album.state}
                resetAll={album.resetAll}
                replaceState={album.replaceState}
                isDark={isDark}
                toggleDark={toggleDark}
                syncStatus={album.syncStatus}
                lastSynced={album.lastSynced}
                forceSync={album.forceSync}
              />
            )}
          </main>
          <BottomNav current={tab} onChange={setTab} isDark={isDark} />
        </div>
      </div>

      {showCelebration && (
        <CelebrationOverlay onClose={() => setShowCelebration(false)} />
      )}

      <ConfirmModal
        open={!!pending && (pending.kind === "reset-dupes" || !!pendingSticker)}
        title={modalCopy.title}
        message={modalCopy.message}
        hint={pendingSticker ? stickerDescription(pendingSticker, pendingTeam?.name) : undefined}
        confirmLabel={modalCopy.confirmLabel}
        cancelLabel="Cancelar"
        onConfirm={confirmPending}
        onCancel={() => setPending(null)}
      />
    </div>
  );
}

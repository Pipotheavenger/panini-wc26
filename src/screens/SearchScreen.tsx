import { useMemo, useState } from "react";
import type { AlbumState } from "../lib/types";
import { searchStickers } from "../lib/stickerEngine";
import { StickerCard } from "../components/StickerCard";
import { EmptyState } from "../components/EmptyState";
import { SectionHeader } from "../components/SectionHeader";

interface SearchScreenProps {
  state: AlbumState;
  toggleCollected: (id: string) => void;
  onInc?: (id: string) => void;
  onDec?: (id: string) => void;
}

type StatusFilter = "all" | "missing" | "collected";

export function SearchScreen({ state, toggleCollected, onInc, onDec }: SearchScreenProps) {
  const [q, setQ]           = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const teamByCode = useMemo(() => new Map(state.teams.map((t) => [t.code, t])), [state.teams]);

  const baseResults = useMemo(() => {
    if (!q.trim()) return [];
    return searchStickers(state, q);
  }, [q, state]);

  const results = useMemo(() => {
    return baseResults.filter((s) => {
      if (status === "missing" && s.collected) return false;
      if (status === "collected" && !s.collected) return false;
      return true;
    });
  }, [baseResults, status]);

  return (
    <div className="space-y-4 pb-6">

      {/* ── Page header ── */}
      <div className="mb-1">
        <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600 mb-0.5">
          FIFA WC26 · Panini
        </div>
        <h1 className="font-display text-2xl font-bold text-ink dark:text-gray-100">Fichas</h1>
      </div>

      {/* ── Sticky bar ── */}
      <div className="sticky top-0 z-20 -mx-4 bg-cream-200/95 dark:bg-dark-900/95 px-4 pb-3 pt-1 backdrop-blur-xl">
        {/* Search input */}
        <div className="relative">
          <svg
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 dark:text-gray-600"
            width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
          >
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            inputMode="search"
            placeholder="Número del sticker (ej: ARG 7, 7)"
            className="w-full stamp-card bg-paper dark:bg-dark-800 py-3 pl-11 pr-10 text-sm text-ink dark:text-gray-100 placeholder:text-ink-300 dark:placeholder:text-gray-600 outline-none transition-all"
            style={{ borderRadius: "4px" }}
          />
          {q && (
            <button
              onClick={() => setQ("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-400 hover:text-ink dark:text-gray-600 dark:hover:text-gray-400"
              aria-label="Limpiar"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M6 6 18 18M6 18 18 6" />
              </svg>
            </button>
          )}
        </div>

        {/* Filter chips */}
        <div className="mt-3 flex gap-2 overflow-x-auto no-scrollbar">
          {(["all", "missing", "collected"] as StatusFilter[]).map((s) => (
            <button
              key={s}
              onClick={() => setStatus(s)}
              className={`shrink-0 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors
                ${status === s
                  ? "bg-ink dark:bg-neon-500 text-cream-200 dark:text-dark-900"
                  : "bg-paper dark:bg-dark-800 text-ink-400 dark:text-gray-500 stamp-card-sm"
                }
              `}
              style={{ borderRadius: "2px" }}
            >
              {s === "all" ? "Todos" : s === "missing" ? "Faltantes" : "Conseguidos"}
            </button>
          ))}

        </div>
      </div>

      {/* ── Results ── */}
      {!q.trim() ? (
        <EmptyState
          title="Empieza a buscar"
          description='Escribe el número del sticker (ej: "ARG 7") o solo el número (ej: "7") para ver todos los que lo tengan.'
        />
      ) : results.length === 0 ? (
        <EmptyState title="Sin resultados" description="Probá con otro número o quitá filtros." />
      ) : (
        <>
          <SectionHeader
            title="Resultados"
            action={
              <span
                className="px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink dark:text-gray-300 stamp-card-sm"
                style={{ borderRadius: "2px" }}
              >
                {results.length}
              </span>
            }
          />
          <ul className="space-y-2">
            {results.slice(0, 60).map((s) => (
              <StickerCard
                key={s.id}
                sticker={s}
                team={s.team ? teamByCode.get(s.team) : undefined}
                onToggle={toggleCollected}
                onInc={onInc}
                onDec={onDec}
              />
            ))}
            {results.length > 60 && (
              <li className="pt-2 text-center text-[10px] font-mono text-ink-300 dark:text-gray-600">
                Mostrando 60 de {results.length}. Refiná la búsqueda.
              </li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}

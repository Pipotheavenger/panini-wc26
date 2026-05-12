import { useMemo, useState } from "react";
import type { AlbumState } from "../lib/types";
import { listDuplicates } from "../lib/stickerEngine";
import { StickerCard } from "../components/StickerCard";

interface DuplicatesScreenProps {
  state: AlbumState;
  toggleCollected: (id: string) => void;
  onInc: (id: string) => void;
  onDec: (id: string) => void;
  resetDuplicates: () => void;
}

export function DuplicatesScreen({
  state,
  toggleCollected,
  onInc,
  onDec,
  resetDuplicates,
}: DuplicatesScreenProps) {
  const entries = useMemo(() => listDuplicates(state), [state]);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "err">("idle");

  const totalDuplicates = entries.reduce((acc, e) => acc + e.count, 0);
  const uniqueDuplicates = entries.length;

  // Desglose por categorías especiales: FWK (intro), escudos (slot 1), foto equipo (slot 13).
  const specialBreakdown = useMemo(() => {
    const acc = {
      fwk:    { unique: 0, total: 0 },
      badge:  { unique: 0, total: 0 },
      photo:  { unique: 0, total: 0 },
    };
    for (const e of entries) {
      const s = e.sticker;
      if (s.section === "intro" || s.id.startsWith("FWK-")) {
        acc.fwk.unique  += 1;
        acc.fwk.total   += e.count;
      } else if (s.category === "badge") {
        acc.badge.unique += 1;
        acc.badge.total  += e.count;
      } else if (s.category === "team-photo") {
        acc.photo.unique += 1;
        acc.photo.total  += e.count;
      }
    }
    return acc;
  }, [entries]);

  function buildShareText(): string {
    if (entries.length === 0) return "";
    // Parse displayCode (e.g. "ARG 7", "FWK 00") into prefix + number for sorting.
    const parsed = entries.map((e) => {
      const m = e.sticker.displayCode.match(/^(\D+?)\s*(\d+)\s*$/);
      const prefix = m ? m[1].trim().toUpperCase() : e.sticker.displayCode.toUpperCase();
      const num = m ? parseInt(m[2], 10) : 0;
      return { code: e.sticker.displayCode, prefix, num, count: e.count };
    });
    // Alfabético por prefijo asc, número desc dentro del mismo prefijo.
    parsed.sort((a, b) => {
      const cmp = a.prefix.localeCompare(b.prefix, "es");
      if (cmp !== 0) return cmp;
      return b.num - a.num;
    });
    return parsed
      .map((p) => (p.count > 1 ? `${p.code} x${p.count}` : p.code))
      .join("\n");
  }

  async function handleShare() {
    const text = buildShareText();
    if (!text) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for non-secure contexts
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      setCopyState("ok");
      setTimeout(() => setCopyState("idle"), 1800);
    } catch {
      setCopyState("err");
      setTimeout(() => setCopyState("idle"), 2200);
    }
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600 mb-0.5">
            FIFA WC26 · Panini
          </div>
          <h1 className="font-display text-2xl font-bold text-ink dark:text-gray-100">
            Repetidas
          </h1>
        </div>
        {uniqueDuplicates > 0 && (
          <span
            className="px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink dark:text-gray-300 stamp-card-sm"
            style={{ borderRadius: "2px" }}
          >
            {uniqueDuplicates}
          </span>
        )}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 gap-2.5">
        <div
          className="stamp-card-sm bg-paper dark:bg-dark-800 px-3 py-3"
          style={{ borderRadius: "3px" }}
        >
          <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-ink-400 dark:text-gray-600">
            Únicas con repetida
          </div>
          <div className="mt-1 font-display text-2xl font-bold tabular-nums text-ink dark:text-gray-100">
            {uniqueDuplicates}
          </div>
        </div>
        <div
          className="stamp-card-sm bg-paper dark:bg-dark-800 px-3 py-3"
          style={{ borderRadius: "3px" }}
        >
          <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-ink-400 dark:text-gray-600">
            Total repetidas
          </div>
          <div className="mt-1 font-display text-2xl font-bold tabular-nums text-ink dark:text-gray-100">
            {totalDuplicates}
          </div>
        </div>
      </div>

      {/* Especiales breakdown */}
      <div>
        <div className="mb-2 text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600">
          Especiales
        </div>
        <div className="grid grid-cols-3 gap-2.5">
          <SpecialStat
            label="FWK"
            sub="Intro"
            unique={specialBreakdown.fwk.unique}
            total={specialBreakdown.fwk.total}
          />
          <SpecialStat
            label="Escudos"
            sub="Slot 1"
            unique={specialBreakdown.badge.unique}
            total={specialBreakdown.badge.total}
          />
          <SpecialStat
            label="Foto equipo"
            sub="Slot 13"
            unique={specialBreakdown.photo.unique}
            total={specialBreakdown.photo.total}
          />
        </div>
      </div>

      {/* Share button */}
      <button
        onClick={handleShare}
        disabled={entries.length === 0}
        className="stamp-card flex w-full items-center gap-3 bg-ink dark:bg-dark-700 p-4 text-left transition-opacity hover:opacity-90 disabled:opacity-40"
        style={{ borderRadius: "3px" }}
      >
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center bg-cream-200 dark:bg-dark-500 text-ink dark:text-gray-300"
          style={{ borderRadius: "2px" }}
        >
          {copyState === "ok" ? (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          ) : (
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          )}
        </span>
        <div className="flex-1 min-w-0">
          <div className="text-sm font-bold text-cream-100 dark:text-gray-100">
            {copyState === "ok"
              ? "¡Copiado al portapapeles!"
              : copyState === "err"
              ? "No se pudo copiar"
              : "Compartir lista de repetidas"}
          </div>
          <div className="text-[10px] font-mono text-cream-400 dark:text-gray-500 truncate">
            {entries.length === 0
              ? "Cuando tengas repetidas, aquí podrás compartirlas"
              : `Ordenada A–Z · ${uniqueDuplicates} stickers · ${totalDuplicates} reps`}
          </div>
        </div>
      </button>

      {/* Reset duplicates button */}
      {entries.length > 0 && (
        <button
          onClick={resetDuplicates}
          className="stamp-card-sm flex w-full items-center gap-3 bg-paper dark:bg-dark-800 p-3 text-left transition-colors hover:bg-cream-100 dark:hover:bg-dark-700"
          style={{ borderRadius: "3px" }}
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#DFAAAA]/30 text-[#7A2828] dark:bg-[#DFAAAA]/15 dark:text-[#DFAAAA]"
            style={{ borderRadius: "2px" }}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 12a9 9 0 1 0 3-6.7" />
              <path d="M3 4v5h5" />
            </svg>
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold text-ink dark:text-gray-100">
              Resetear repetidas
            </div>
            <div className="text-[10px] font-mono text-ink-300 dark:text-gray-600 truncate">
              Deja todo en x1 · no toca las que ya tenés pegadas
            </div>
          </div>
        </button>
      )}

      {/* Empty state */}
      {entries.length === 0 && (
        <div
          className="flex flex-col items-center justify-center stamp-card-sm bg-paper dark:bg-dark-800 px-6 py-14 text-center"
          style={{ borderRadius: "3px" }}
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mb-3 text-ink-200 dark:text-dark-500"
          >
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
          </svg>
          <p className="font-display text-base font-bold text-ink-400 dark:text-gray-500">
            Sin repetidas todavía
          </p>
          <p className="mt-1 text-sm text-ink-300 dark:text-gray-600">
            Cuando una figurita aparezca dos o más veces, sumá copias con el botón{" "}
            <span className="font-mono font-bold">+</span> en la ficha del sticker.
          </p>
        </div>
      )}

      {/* List */}
      {entries.length > 0 && (
        <ul className="space-y-2">
          {entries.map((e) => (
            <StickerCard
              key={e.sticker.id}
              sticker={e.sticker}
              team={e.team}
              onToggle={toggleCollected}
              onInc={onInc}
              onDec={onDec}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function SpecialStat({
  label,
  sub,
  unique,
  total,
}: {
  label: string;
  sub: string;
  unique: number;
  total: number;
}) {
  const has = unique > 0;
  return (
    <div
      className={`stamp-card-sm px-2.5 py-2.5 ${
        has
          ? "bg-[#A8CDB4]/20 dark:bg-[#A8CDB4]/10"
          : "bg-paper dark:bg-dark-800"
      }`}
      style={{ borderRadius: "3px" }}
    >
      <div className="text-[9px] font-bold uppercase tracking-[0.18em] text-ink-400 dark:text-gray-600 truncate">
        {label}
      </div>
      <div
        className={`mt-1 font-display text-xl font-bold tabular-nums leading-none ${
          has
            ? "text-[#2A6040] dark:text-[#A8CDB4]"
            : "text-ink dark:text-gray-100"
        }`}
      >
        {unique}
      </div>
      <div className="mt-1 text-[9px] font-mono text-ink-300 dark:text-gray-600 leading-tight">
        {sub} · {total} {total === 1 ? "rep" : "reps"}
      </div>
    </div>
  );
}

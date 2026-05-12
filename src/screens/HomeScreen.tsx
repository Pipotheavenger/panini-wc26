import { useMemo, useState } from "react";
import type { AlbumState, Tab } from "../lib/types";
import {
  summarize, nearComplete, recentlyCollected, progressByGroup, progressIntro,
  nationsCompleteCount
} from "../lib/stickerEngine";
import { StatBadge } from "../components/StatBadge";
import { SectionHeader } from "../components/SectionHeader";
import { PolaroidCard } from "../components/StickerCard";

interface HomeScreenProps {
  state: AlbumState;
  setAlbumName: (name: string) => void;
  toggleCollected: (id: string) => void;
  goTo: (tab: Tab) => void;
  isDark: boolean;
}

/* Segment progress bar — filled ink blocks */
function BlocksBar({ pct, segments = 20 }: { pct: number; segments?: number }) {
  const filled = Math.round((pct / 100) * segments);
  return (
    <div className="flex gap-[3px] mt-2">
      {Array.from({ length: segments }).map((_, i) => (
        <div
          key={i}
          className={`flex-1 h-[6px] transition-colors duration-300 ${
            i < filled ? "bg-ink dark:bg-neon-500" : "bg-ink-100 dark:bg-dark-600"
          }`}
          style={{ borderRadius: "1px" }}
        />
      ))}
    </div>
  );
}

export function HomeScreen({ state, setAlbumName, toggleCollected, goTo, isDark }: HomeScreenProps) {
  void isDark;
  const [editing, setEditing]     = useState(false);
  const [draftName, setDraftName] = useState(state.albumName);

  const total         = useMemo(() => summarize(state.stickers), [state.stickers]);
  const intro         = useMemo(() => progressIntro(state), [state]);
  const groupProgress = useMemo(() => progressByGroup(state), [state]);
  const near          = useMemo(() => nearComplete(state, 3), [state]);
  const recent        = useMemo(() => recentlyCollected(state, 8), [state]);
  const teamByCode    = useMemo(() => new Map(state.teams.map((t) => [t.code, t])), [state.teams]);
  const nationsComplete = useMemo(() => nationsCompleteCount(state), [state]);

  const topGroups = [...groupProgress]
    .sort((a, b) => b.summary.pct - a.summary.pct)
    .slice(0, 3);

  function commitName() {
    const next = draftName.trim() || "Mi álbum WC26";
    setAlbumName(next);
    setEditing(false);
  }

  const TILT = [-1, 1, -1, 0, 1, -1, 1, 0];

  return (
    <div className="space-y-5 pb-6">

      {/* ── Stamp header ── */}
      <header>
        {/* Album label */}
        <div className="flex items-center justify-between mb-2">
          <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600">
            Álbum · WC26
          </div>
          <div className="text-[9px] font-bold uppercase tracking-[0.20em] text-ink-300 dark:text-gray-600">
            Panini
          </div>
        </div>

        {/* Name stamp */}
        {editing ? (
          <input
            autoFocus
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onBlur={commitName}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitName();
              if (e.key === "Escape") setEditing(false);
            }}
            className="w-full stamp-card bg-paper dark:bg-dark-700 px-3 py-2 font-display text-xl font-bold text-ink dark:text-gray-100 outline-none"
            style={{ borderRadius: "2px" }}
            maxLength={48}
          />
        ) : (
          <button
            type="button"
            onClick={() => { setDraftName(state.albumName); setEditing(true); }}
            className="stamp-card bg-paper dark:bg-dark-800 px-4 py-2.5 flex items-center justify-between w-full gap-2 transition-shadow hover:shadow-card-lg"
            style={{ borderRadius: "2px" }}
          >
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[0.22em] text-ink-400 dark:text-gray-600 mb-0.5">
                Propiedad de
              </div>
              <h1 className="font-display text-xl font-bold text-ink dark:text-gray-100 leading-tight">
                {state.albumName}
              </h1>
            </div>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"
              className="text-ink-300 dark:text-dark-500 shrink-0">
              <path d="M12 20h9" strokeLinecap="round" />
              <path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </header>

      {/* ── Progress hero ── */}
      <section
        className="stamp-card bg-paper dark:bg-dark-800 px-5 py-5"
        style={{ borderRadius: "4px" }}
      >
        <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600 mb-3">
          Progreso
        </div>

        {/* Big percentage */}
        <div className="font-display text-[72px] font-bold leading-none tabular-nums text-ink dark:text-gray-100">
          {total.pct}
          <span className="text-[40px] text-ink-300 dark:text-gray-500">%</span>
        </div>

        <div className="mt-2 text-sm font-mono text-ink-400 dark:text-gray-500">
          {total.collected} de {total.total} pegados &nbsp;·&nbsp; faltan{" "}
          <span className="font-bold text-ink dark:text-gray-300">{total.missing}</span>
        </div>

        <BlocksBar pct={total.pct} segments={20} />
      </section>

      {/* ── Stats row ── */}
      <div className="grid grid-cols-3 gap-2.5">
        <StatBadge label="Naciones"     value={`${nationsComplete}/${state.teams.length}`} />
        <StatBadge label="Faltan"       value={total.missing} />
        <StatBadge label="Completados"  value={`${total.collected}/${total.total}`} />
      </div>

      {/* ── Quick actions ── */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          onClick={() => goTo("search")}
          className="stamp-card-sm bg-paper dark:bg-dark-800 p-4 text-left transition-shadow hover:shadow-card-lg flex items-center gap-3"
          style={{ borderRadius: "3px" }}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink/8 dark:bg-white/5 text-ink dark:text-gray-300"
            style={{ borderRadius: "2px" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
            </svg>
          </span>
          <div>
            <div className="text-sm font-bold text-ink dark:text-gray-100">Buscar</div>
            <div className="text-[10px] font-mono text-ink-400 dark:text-gray-600">por número</div>
          </div>
        </button>

        <button
          onClick={() => goTo("notes")}
          className="stamp-card-sm bg-paper dark:bg-dark-800 p-4 text-left transition-shadow hover:shadow-card-lg flex items-center gap-3"
          style={{ borderRadius: "3px" }}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink/8 dark:bg-white/5 text-ink dark:text-gray-300"
            style={{ borderRadius: "2px" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
          </span>
          <div>
            <div className="text-sm font-bold text-ink dark:text-gray-100">Repetidas</div>
            <div className="text-[10px] font-mono text-ink-400 dark:text-gray-600">para intercambiar</div>
          </div>
        </button>
      </div>

      {/* ── Near complete ── */}
      {near.length > 0 && (
        <section>
          <SectionHeader
            eyebrow="Estás cerca"
            title="Por terminar"
            action={
              <span
                className="px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink dark:text-gray-300 stamp-card-sm"
                style={{ borderRadius: "2px" }}
              >
                {near.length}
              </span>
            }
          />
          <ul className="space-y-2">
            {near.slice(0, 4).map((p) => (
              <li
                key={p.key}
                className="stamp-card-sm bg-paper dark:bg-dark-800 flex items-center gap-3 p-3"
                style={{ borderRadius: "3px" }}
              >
                <div
                  className="flex h-10 w-10 shrink-0 items-center justify-center font-mono text-xs font-bold text-ink dark:text-gray-300 bg-ink-50 dark:bg-dark-600"
                  style={{ borderRadius: "2px" }}
                >
                  {p.team?.code}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-ink dark:text-gray-100 truncate">{p.label}</div>
                  <div className="text-[10px] font-mono text-ink-400 dark:text-gray-500 mt-0.5">
                    {p.summary.collected}/{p.summary.total} · faltan {p.summary.missing}
                  </div>
                </div>
                <div className="font-display text-xl font-bold tabular-nums text-ink dark:text-gray-200">
                  {p.summary.pct}%
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* ── Top groups ── */}
      <section>
        <SectionHeader eyebrow="Avance" title="Grupos más adelantados" />
        <div className="space-y-2">
          {topGroups.map((g) => (
            <div
              key={g.key}
              className="stamp-card-sm bg-paper dark:bg-dark-800 p-3"
              style={{ borderRadius: "3px" }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span
                    className="px-2 py-0.5 font-mono text-xs font-bold text-ink dark:text-gray-300 bg-ink-50 dark:bg-dark-600"
                    style={{ borderRadius: "2px" }}
                  >
                    G{g.group}
                  </span>
                  <span className="text-sm font-semibold text-ink dark:text-gray-200">{g.label}</span>
                </div>
                <span className="font-display text-sm font-bold tabular-nums text-ink dark:text-gray-100">
                  {g.summary.pct}%
                </span>
              </div>
              <div className="h-[5px] overflow-hidden bg-ink-100 dark:bg-dark-600" style={{ borderRadius: "1px" }}>
                <div
                  className="grad-bar h-full transition-all duration-700"
                  style={{ width: `${g.summary.pct}%`, borderRadius: "1px" }}
                />
              </div>
              <div className="mt-1.5 text-[10px] font-mono text-ink-300 dark:text-gray-600">
                {g.summary.collected} / {g.summary.total}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Intro / specials ── */}
      <section>
        <SectionHeader eyebrow="Especiales" title={intro.label} />
        <div
          className="stamp-card-sm bg-paper dark:bg-dark-800 p-3"
          style={{ borderRadius: "3px" }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="text-[10px] font-mono text-ink-400 dark:text-gray-500">
              {intro.summary.collected} de {intro.summary.total}
            </div>
            <div className="font-display text-sm font-bold text-ink dark:text-gray-100">
              {intro.summary.pct}%
            </div>
          </div>
          <div className="h-[5px] overflow-hidden bg-ink-100 dark:bg-dark-600" style={{ borderRadius: "1px" }}>
            <div
              className="grad-bar h-full transition-all duration-700"
              style={{ width: `${intro.summary.pct}%`, borderRadius: "1px" }}
            />
          </div>
        </div>
      </section>

      {/* ── Recently collected (polaroid scroll) ── */}
      {recent.length > 0 && (
        <section>
          <div className="flex items-end justify-between mb-3">
            <div>
              <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600 mb-0.5">
                Recientes
              </div>
              <h2 className="font-display text-lg font-bold text-ink dark:text-gray-100 leading-tight">
                Últimos pegados
              </h2>
            </div>
            <button
              onClick={() => goTo("search")}
              className="text-[10px] font-bold uppercase tracking-wider text-ink-400 dark:text-gray-500 hover:text-ink dark:hover:text-gray-300 transition-colors"
            >
              Ver todos →
            </button>
          </div>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {recent.map((s, i) => (
              <PolaroidCard
                key={s.id}
                sticker={s}
                team={s.team ? teamByCode.get(s.team) : undefined}
                onToggle={toggleCollected}
                tilt={TILT[i % TILT.length]}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

import { useMemo, useState } from "react";
import type { AlbumState } from "../lib/types";
import { progressByTeam, summarize } from "../lib/stickerEngine";
import { StickerCard } from "../components/StickerCard";
import { SectionHeader } from "../components/SectionHeader";

interface CatalogScreenProps {
  state: AlbumState;
  toggleCollected: (id: string) => void;
  onInc?: (id: string) => void;
  onDec?: (id: string) => void;
}

type SortMode = "groups" | "alpha";
type StatusFilter = "all" | "collected" | "missing";

export function CatalogScreen({ state, toggleCollected, onInc, onDec }: CatalogScreenProps) {
  const [openTeam, setOpenTeam] = useState<string | null>(null);
  const [innerQ, setInnerQ]     = useState("");
  const [sortMode, setSortMode] = useState<SortMode>("groups");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const teamProgress = useMemo(() => progressByTeam(state), [state]);
  const teamByCode   = useMemo(() => new Map(state.teams.map((t) => [t.code, t])), [state.teams]);
  const groupByCode  = useMemo(() => {
    const m = new Map<string, string>();
    state.groups.forEach((g) => g.teams.forEach((c) => m.set(c, g.id)));
    return m;
  }, [state.groups]);

  const alphaTeams = useMemo(() => {
    const q = innerQ.trim().toLowerCase();
    return [...state.teams]
      .filter((t) => {
        if (!q) return true;
        return t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q);
      })
      .sort((a, b) => a.code.localeCompare(b.code, "es", { sensitivity: "base" }));
  }, [state.teams, innerQ]);

  const introStickersAll = useMemo(
    () => state.stickers.filter((s) => s.section === "intro"),
    [state.stickers]
  );
  const introStickers = useMemo(() => {
    if (statusFilter === "collected") return introStickersAll.filter((s) => s.collected);
    if (statusFilter === "missing")   return introStickersAll.filter((s) => !s.collected);
    return introStickersAll;
  }, [introStickersAll, statusFilter]);
  const introSummary = summarize(introStickersAll);

  return (
    <div className="space-y-5 pb-6">

      {/* ── Page header ── */}
      <div>
        <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600 mb-0.5">
          FIFA WC26 · Panini
        </div>
        <h1 className="font-display text-2xl font-bold text-ink dark:text-gray-100">Álbum</h1>
      </div>

      {/* ── Search ── */}
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400 dark:text-gray-600"
          width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
        >
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        <input
          value={innerQ}
          onChange={(e) => setInnerQ(e.target.value)}
          placeholder="Filtrar selección…"
          className="w-full stamp-card-sm bg-paper dark:bg-dark-800 py-2.5 pl-10 pr-4 text-sm text-ink dark:text-gray-100 placeholder:text-ink-300 dark:placeholder:text-gray-600 outline-none"
          style={{ borderRadius: "3px" }}
        />
      </div>

      {/* ── Sort toggle + Status filter ── */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-ink-400 dark:text-gray-600">
            Orden
          </span>
          <div
            className="inline-flex stamp-card-sm bg-paper dark:bg-dark-800 p-0.5"
            style={{ borderRadius: "3px" }}
            role="tablist"
            aria-label="Orden de equipos"
          >
            <button
              type="button"
              role="tab"
              aria-selected={sortMode === "groups"}
              onClick={() => setSortMode("groups")}
              className={`px-3 py-1 text-xs font-semibold transition-colors ${
                sortMode === "groups"
                  ? "bg-ink text-paper dark:bg-gray-100 dark:text-dark-900"
                  : "text-ink-400 dark:text-gray-500 hover:text-ink dark:hover:text-gray-200"
              }`}
              style={{ borderRadius: "2px" }}
            >
              Mundial
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={sortMode === "alpha"}
              onClick={() => setSortMode("alpha")}
              className={`px-3 py-1 text-xs font-semibold transition-colors ${
                sortMode === "alpha"
                  ? "bg-ink text-paper dark:bg-gray-100 dark:text-dark-900"
                  : "text-ink-400 dark:text-gray-500 hover:text-ink dark:hover:text-gray-200"
              }`}
              style={{ borderRadius: "2px" }}
            >
              A–Z
            </button>
          </div>
        </div>

        <div
          className="inline-flex stamp-card-sm bg-paper dark:bg-dark-800 p-0.5"
          style={{ borderRadius: "3px" }}
          role="tablist"
          aria-label="Filtrar por estado"
        >
          {(["all", "collected", "missing"] as StatusFilter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={statusFilter === f}
              onClick={() => setStatusFilter(f)}
              className={`px-2.5 py-1 text-xs font-semibold transition-colors ${
                statusFilter === f
                  ? f === "collected"
                    ? "bg-pitch-500 text-white"
                    : f === "missing"
                    ? "bg-flag-500 text-white"
                    : "bg-ink text-paper dark:bg-gray-100 dark:text-dark-900"
                  : "text-ink-400 dark:text-gray-500 hover:text-ink dark:hover:text-gray-200"
              }`}
              style={{ borderRadius: "2px" }}
            >
              {f === "all" ? "Todas" : f === "collected" ? "Tengo" : "Faltan"}
            </button>
          ))}
        </div>
      </div>

      {/* ── Intro section ── */}
      <section>
        <SectionHeader eyebrow="Sección 0" title="Introducción y Especiales" />
        <button
          onClick={() => setOpenTeam(openTeam === "__intro" ? null : "__intro")}
          className="stamp-card-sm bg-paper dark:bg-dark-800 flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-cream-100 dark:hover:bg-dark-700"
          style={{ borderRadius: "3px" }}
        >
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center font-mono text-xs font-bold text-ink dark:text-gray-300 bg-ink-50 dark:bg-dark-600"
            style={{ borderRadius: "2px" }}
          >
            INT
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold text-ink dark:text-gray-100 mb-1.5">
              20 stickers iniciales
            </div>
            <div className="h-[4px] overflow-hidden bg-ink-100 dark:bg-dark-600" style={{ borderRadius: "1px" }}>
              <div className="grad-bar h-full" style={{ width: `${introSummary.pct}%`, borderRadius: "1px" }} />
            </div>
          </div>
          <div className="flex flex-col items-end shrink-0">
            <div className="font-display text-sm font-bold tabular-nums text-ink dark:text-gray-100">
              {introSummary.pct}%
            </div>
            <div className="text-[10px] font-mono text-ink-300 dark:text-gray-600">
              {introSummary.collected}/{introSummary.total}
            </div>
          </div>
          <svg
            width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"
            className={`text-ink-300 dark:text-gray-600 transition-transform ${openTeam === "__intro" ? "rotate-180" : ""}`}
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>
        {openTeam === "__intro" && (
          <ul className="mt-2 space-y-1.5 animate-fade-up">
            {introStickers.map((s) => (
              <StickerCard
                key={s.id}
                sticker={s}
                onToggle={toggleCollected}
                onInc={onInc}
                onDec={onDec}
                compact
              />
            ))}
          </ul>
        )}
      </section>

      {/* ── Groups ── */}
      {sortMode === "groups" && state.groups.map((g) => {
        const teamsInGroup = g.teams
          .map((code) => teamByCode.get(code))
          .filter((t): t is NonNullable<typeof t> => Boolean(t))
          .filter((t) => {
            if (!innerQ.trim()) return true;
            const q = innerQ.toLowerCase();
            return t.name.toLowerCase().includes(q) || t.code.toLowerCase().includes(q);
          })
          .filter((t) => {
            if (statusFilter === "all") return true;
            const ts = state.stickers.filter((s) => s.team === t.code);
            return statusFilter === "collected" ? ts.some((s) => s.collected) : ts.some((s) => !s.collected);
          });

        if (teamsInGroup.length === 0) return null;

        return (
          <section key={g.id}>
            <div className="mb-3 flex items-center gap-3">
              <span
                className="px-2.5 py-0.5 font-mono text-xs font-bold text-ink dark:text-gray-300 bg-ink-50 dark:bg-dark-600 stamp-card-sm"
                style={{ borderRadius: "2px" }}
              >
                G{g.id}
              </span>
              <h2 className="font-display text-base font-bold text-ink dark:text-gray-100">
                Grupo {g.id}
              </h2>
            </div>
            <ul className="space-y-1.5">
              {teamsInGroup.map((team) => {
                const tp     = teamProgress.find((x) => x.team?.code === team.code)!;
                const isOpen = openTeam === team.code;
                const allTeamStickers = state.stickers.filter((s) => s.team === team.code);
                const teamStickers = statusFilter === "collected"
                  ? allTeamStickers.filter((s) => s.collected)
                  : statusFilter === "missing"
                  ? allTeamStickers.filter((s) => !s.collected)
                  : allTeamStickers;

                return (
                  <li
                    key={team.code}
                    className="overflow-hidden stamp-card-sm bg-paper dark:bg-dark-800"
                    style={{ borderRadius: "3px" }}
                  >
                    <button
                      onClick={() => setOpenTeam(isOpen ? null : team.code)}
                      className="flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-cream-100 dark:hover:bg-dark-700"
                    >
                      <div
                        className="flex h-10 w-10 shrink-0 items-center justify-center font-mono text-[10px] font-bold text-ink dark:text-gray-300 bg-ink-50 dark:bg-dark-600"
                        style={{ borderRadius: "2px" }}
                      >
                        {team.code}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-ink dark:text-gray-100 truncate mb-1.5">
                          {team.name}
                        </div>
                        <div className="h-[4px] overflow-hidden bg-ink-100 dark:bg-dark-600" style={{ borderRadius: "1px" }}>
                          <div
                            className="grad-bar h-full transition-all"
                            style={{ width: `${tp.summary.pct}%`, borderRadius: "1px" }}
                          />
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <div className="font-display text-sm font-bold tabular-nums text-ink dark:text-gray-100">
                          {tp.summary.pct}%
                        </div>
                        <div className="text-[10px] font-mono text-ink-300 dark:text-gray-600 tabular-nums">
                          {tp.summary.collected}/{tp.summary.total}
                        </div>
                      </div>
                      <svg
                        width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"
                        className={`ml-1 shrink-0 text-ink-300 dark:text-gray-600 transition-transform ${isOpen ? "rotate-180" : ""}`}
                      >
                        <path d="m6 9 6 6 6-6" />
                      </svg>
                    </button>

                    {isOpen && (
                      <ul className="space-y-1.5 border-t border-ink-100 dark:border-dark-600 bg-cream-100 dark:bg-dark-700 p-3 animate-fade-up">
                        {teamStickers.map((s) => (
                          <StickerCard
                            key={s.id}
                            sticker={s}
                            team={team}
                            onToggle={toggleCollected}
                            onInc={onInc}
                            onDec={onDec}
                            compact
                          />
                        ))}
                      </ul>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}

      {/* ── Alphabetical view ── */}
      {sortMode === "alpha" && (
        <section>
          <div className="mb-3 flex items-center gap-3">
            <span
              className="px-2.5 py-0.5 font-mono text-xs font-bold text-ink dark:text-gray-300 bg-ink-50 dark:bg-dark-600 stamp-card-sm"
              style={{ borderRadius: "2px" }}
            >
              A–Z
            </span>
            <h2 className="font-display text-base font-bold text-ink dark:text-gray-100">
              Equipos en orden alfabético
            </h2>
          </div>
          <ul className="space-y-1.5">
            {alphaTeams
              .filter((t) => {
                if (statusFilter === "all") return true;
                const ts = state.stickers.filter((s) => s.team === t.code);
                return statusFilter === "collected" ? ts.some((s) => s.collected) : ts.some((s) => !s.collected);
              })
              .map((team) => {
              const tp     = teamProgress.find((x) => x.team?.code === team.code)!;
              const isOpen = openTeam === team.code;
              const allTeamStickers = state.stickers.filter((s) => s.team === team.code);
              const teamStickers = statusFilter === "collected"
                ? allTeamStickers.filter((s) => s.collected)
                : statusFilter === "missing"
                ? allTeamStickers.filter((s) => !s.collected)
                : allTeamStickers;
              const groupId = groupByCode.get(team.code);

              return (
                <li
                  key={team.code}
                  className="overflow-hidden stamp-card-sm bg-paper dark:bg-dark-800"
                  style={{ borderRadius: "3px" }}
                >
                  <button
                    onClick={() => setOpenTeam(isOpen ? null : team.code)}
                    className="flex w-full items-center gap-3 p-3 text-left transition-colors hover:bg-cream-100 dark:hover:bg-dark-700"
                  >
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center font-mono text-[10px] font-bold text-ink dark:text-gray-300 bg-ink-50 dark:bg-dark-600"
                      style={{ borderRadius: "2px" }}
                    >
                      {team.code}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1.5">
                        <div className="text-sm font-semibold text-ink dark:text-gray-100 truncate">
                          {team.name}
                        </div>
                        {groupId && (
                          <span className="font-mono text-[9px] font-bold text-ink-300 dark:text-gray-600 shrink-0">
                            G{groupId}
                          </span>
                        )}
                      </div>
                      <div className="h-[4px] overflow-hidden bg-ink-100 dark:bg-dark-600" style={{ borderRadius: "1px" }}>
                        <div
                          className="grad-bar h-full transition-all"
                          style={{ width: `${tp?.summary.pct ?? 0}%`, borderRadius: "1px" }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <div className="font-display text-sm font-bold tabular-nums text-ink dark:text-gray-100">
                        {tp?.summary.pct ?? 0}%
                      </div>
                      <div className="text-[10px] font-mono text-ink-300 dark:text-gray-600 tabular-nums">
                        {tp?.summary.collected ?? 0}/{tp?.summary.total ?? 0}
                      </div>
                    </div>
                    <svg
                      width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"
                      className={`ml-1 shrink-0 text-ink-300 dark:text-gray-600 transition-transform ${isOpen ? "rotate-180" : ""}`}
                    >
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </button>

                  {isOpen && (
                    <ul className="space-y-1.5 border-t border-ink-100 dark:border-dark-600 bg-cream-100 dark:bg-dark-700 p-3 animate-fade-up">
                      {teamStickers.map((s) => (
                        <StickerCard
                          key={s.id}
                          sticker={s}
                          team={team}
                          onToggle={toggleCollected}
                          onInc={onInc}
                          onDec={onDec}
                          compact
                        />
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}

import type { Sticker, Team } from "../lib/types";
import { stickerDescription, effectiveCount } from "../lib/stickerEngine";

interface StickerCardProps {
  sticker: Sticker;
  team?: Team;
  onToggle: (id: string) => void;
  onInc?: (id: string) => void;
  onDec?: (id: string) => void;
  compact?: boolean;
  polaroid?: boolean;
}

const categoryLabel: Record<string, string> = {
  player:       "Jugador",
  "team-photo": "Foto equipo",
  badge:        "Escudo",
  stadium:      "Estadio",
  history:      "Historia",
  calendar:     "Calendario",
  intro:        "Introducción",
  extra:        "Extra",
  promo:        "Promo",
  unknown:      "Otro"
};

/* deterministic color from team code */
const PHOTO_COLORS = [
  "#A8CDB4", // green
  "#9EC4D8", // blue
  "#EDD890", // yellow
  "#DFAAAA", // red
  "#C0B0D8", // purple
  "#E8BE94", // orange
  "#98C8C0", // teal
  "#E8B0C8", // rose
] as const;

function stickerPhotoColor(code?: string): string {
  if (!code) return PHOTO_COLORS[0];
  let h = 0;
  for (let i = 0; i < code.length; i++) {
    h = (h * 31 + code.charCodeAt(i)) & 255;
  }
  return PHOTO_COLORS[h % PHOTO_COLORS.length];
}

/* ── Polaroid card (used in "Últimos pegados" horizontal scroll) ── */
export function PolaroidCard({
  sticker, team, onToggle, tilt = 0
}: {
  sticker: Sticker;
  team?: Team;
  onToggle: (id: string) => void;
  tilt?: number;
}) {
  const photoColor = stickerPhotoColor(sticker.team ?? sticker.section);
  const tiltClass = tilt < 0 ? "tilt-left" : tilt > 0 ? "tilt-right" : "tilt-none";

  return (
    <button
      type="button"
      onClick={() => onToggle(sticker.id)}
      aria-pressed={sticker.collected}
      className={`shrink-0 w-[88px] stamp-card-sm bg-paper dark:bg-dark-700 overflow-hidden transition-transform duration-200 active:scale-95 ${tiltClass}`}
      style={{ borderRadius: "3px" }}
    >
      {/* Photo area */}
      <div
        className="h-[76px] w-full flex items-center justify-center relative"
        style={{ backgroundColor: photoColor }}
      >
        <span className="font-mono text-xs font-bold text-ink/60 dark:text-ink-900/60 uppercase tracking-wider">
          {sticker.team ?? "INT"}
        </span>
        {sticker.collected && (
          <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink/80 text-[8px] font-bold text-paper">
            ✓
          </span>
        )}
      </div>
      {/* Label strip */}
      <div className="px-2 py-1.5 bg-paper dark:bg-dark-700">
        <div className="truncate text-[9px] font-bold uppercase tracking-wide text-ink dark:text-gray-100 leading-tight">
          {stickerDescription(sticker, team?.name).split(" ").slice(0, 3).join(" ")}
        </div>
        <div className="text-[8px] font-mono text-ink-400 dark:text-gray-500 mt-0.5">
          {sticker.displayCode}
        </div>
        {team && (
          <div className="text-[8px] uppercase tracking-wide text-ink-300 dark:text-gray-600 mt-0.5">
            {team.code}
          </div>
        )}
      </div>
    </button>
  );
}

/* ── Standard list card ── */
export function StickerCard({ sticker, team, onToggle, onInc, onDec, compact }: StickerCardProps) {
  const c = sticker.collected;
  const count = effectiveCount(sticker);
  const showCounter = c && (onInc || onDec);

  function handleCardClick() {
    onToggle(sticker.id);
  }

  function stop<E extends React.SyntheticEvent>(e: E) {
    e.stopPropagation();
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleCardClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          handleCardClick();
        }
      }}
      aria-pressed={c}
      className={`group w-full text-left stamp-card-sm cursor-pointer
        bg-paper dark:bg-dark-800
        px-4 py-3
        transition-all duration-200 active:scale-[0.98]
        ${c
          ? "border-l-4 border-l-[#7AAF88] bg-[#A8CDB4]/15 dark:bg-[#7AAF88]/10"
          : "border-l-4 border-l-[#C07878]"}
      `}
      style={{ borderRadius: "4px" }}
    >
      <div className="flex items-center gap-3">
        {/* Code badge */}
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center font-mono text-xs font-bold
          ${c
            ? "bg-[#A8CDB4]/60 text-[#2A6040] dark:bg-[#A8CDB4]/25 dark:text-[#A8CDB4]"
            : "bg-[#DFAAAA]/40 text-[#7A2828] dark:bg-[#DFAAAA]/20 dark:text-[#DFAAAA]"
          }
        `}
          style={{ borderRadius: "2px" }}
        >
          {sticker.displayCode}
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className={`truncate text-sm font-semibold
              ${c ? "text-ink dark:text-gray-100" : "text-ink dark:text-gray-100"}
            `}>
              {stickerDescription(sticker, team?.name)}
            </span>
            {!sticker.verified && (
              <span className="ml-auto shrink-0 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-ink-300 dark:text-gray-600 border border-ink-100 dark:border-dark-500"
                style={{ borderRadius: "2px" }}
              >
                no verificado
              </span>
            )}
          </div>
          {!compact && (
            <div className="mt-1 flex items-center gap-2 text-xs text-ink-400 dark:text-gray-500">
              <span>{categoryLabel[sticker.category] ?? sticker.category}</span>
              {team && (
                <>
                  <span aria-hidden>·</span>
                  <span>{team.name}</span>
                  <span aria-hidden>·</span>
                  <span className="font-mono">G{team.group}</span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Counter or status pill */}
        {showCounter ? (
          <div
            className="shrink-0 flex items-center gap-1"
            onClick={stop}
            onKeyDown={stop}
          >
            <button
              type="button"
              onClick={(e) => { stop(e); onDec?.(sticker.id); }}
              className="flex h-8 w-8 items-center justify-center bg-[#A8CDB4]/40 text-[#2A6040] dark:bg-[#A8CDB4]/20 dark:text-[#A8CDB4] font-bold transition-transform active:scale-90"
              style={{ borderRadius: "2px" }}
              aria-label="Quitar una copia"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <path d="M5 12h14" />
              </svg>
            </button>
            <div
              className="min-w-[36px] px-1 text-center font-display text-sm font-bold tabular-nums text-[#2A6040] dark:text-[#A8CDB4] leading-tight"
              aria-live="polite"
            >
              ×{count}
            </div>
            <button
              type="button"
              onClick={(e) => { stop(e); onInc?.(sticker.id); }}
              className="flex h-8 w-8 items-center justify-center bg-[#7AAF88] text-paper dark:bg-[#7AAF88] dark:text-dark-900 font-bold transition-transform active:scale-90"
              style={{ borderRadius: "2px" }}
              aria-label="Sumar una copia"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </button>
          </div>
        ) : (
          <div className={`shrink-0 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider
            ${c
              ? "bg-[#A8CDB4]/30 text-[#2A6040] dark:bg-[#A8CDB4]/20 dark:text-[#A8CDB4] border border-[#7AAF88]/60"
              : "bg-[#DFAAAA]/30 text-[#7A2828] dark:bg-[#DFAAAA]/20 dark:text-[#DFAAAA] border border-[#C07878]/60"
            }
          `}
            style={{ borderRadius: "2px" }}
          >
            {c ? "✓ Tengo" : "Falta"}
          </div>
        )}
      </div>
    </div>
  );
}

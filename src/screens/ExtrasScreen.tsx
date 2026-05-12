import { useMemo, useState } from "react";
import type { AlbumState, Sticker } from "../lib/types";
import { StickerCard } from "../components/StickerCard";
import { EmptyState } from "../components/EmptyState";
import { SectionHeader } from "../components/SectionHeader";

interface ExtrasScreenProps {
  state: AlbumState;
  toggleCollected: (id: string) => void;
  addExtraSticker: (input: Omit<Sticker, "createdAt" | "updatedAt">) => void;
  removeSticker: (id: string) => void;
}

export function ExtrasScreen({ state, toggleCollected, addExtraSticker, removeSticker }: ExtrasScreenProps) {
  const extras = useMemo(
    () => state.stickers.filter((s) => s.section === "extras" || s.category === "extra" || s.category === "promo"),
    [state.stickers]
  );

  const [code, setCode]   = useState("");
  const [title, setTitle] = useState("");

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim() || !title.trim()) return;
    const id = `EXT-${code.trim().toUpperCase().replace(/\s+/g, "-")}`;
    if (state.stickers.some((s) => s.id === id)) {
      alert("Ya existe un sticker con ese código.");
      return;
    }
    addExtraSticker({
      id,
      displayCode: code.trim().toUpperCase(),
      title: title.trim(),
      team: null,
      section: "extras",
      category: "extra",
      verified: false,
      sourceType: "secondary",
      collected: false,
      note: "Sticker extra agregado manualmente."
    });
    setCode("");
    setTitle("");
  }

  return (
    <div className="space-y-5 pb-6">
      {/* ── Hero ── */}
      <header className="relative overflow-hidden rounded-3xl bg-dark-800 dark:bg-dark-700 p-5 shadow-card-dark border border-dark-600">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-neon-500/10 blur-2xl" aria-hidden />
        <div className="relative">
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-neon-500">
            Extras y Promos
          </div>
          <h1 className="mt-1 font-display text-xl font-bold text-white">
            Stickers fuera del álbum base
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Coca-Cola, promos regionales, parallels.{" "}
            <span className="font-semibold text-neon-400">[Unverified]</span>{" "}
            Sin checklist oficial para WC26 aún.
          </p>
        </div>
      </header>

      {/* ── Form ── */}
      <div className="rounded-2xl bg-white dark:bg-dark-800 border border-gray-100 dark:border-dark-600 p-4 shadow-card dark:shadow-card-dark">
        <SectionHeader eyebrow="Agregar" title="Nuevo sticker extra" />
        <form onSubmit={handleAdd} className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            <input
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="C1"
              maxLength={12}
              className="col-span-1 rounded-xl border border-gray-200 dark:border-dark-500 bg-gray-50 dark:bg-dark-700 px-3 py-2.5 font-mono text-sm uppercase text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-600 outline-none focus:border-pitch-500 dark:focus:border-neon-500"
            />
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Descripción"
              maxLength={60}
              className="col-span-2 rounded-xl border border-gray-200 dark:border-dark-500 bg-gray-50 dark:bg-dark-700 px-3 py-2.5 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 dark:placeholder:text-gray-600 outline-none focus:border-pitch-500 dark:focus:border-neon-500"
            />
          </div>
          <button
            type="submit"
            disabled={!code.trim() || !title.trim()}
            className="w-full rounded-full bg-pitch-500 dark:bg-neon-500 px-4 py-2.5 text-sm font-bold text-white dark:text-dark-900 shadow-fab dark:shadow-fab-neon transition-opacity disabled:opacity-40"
          >
            Agregar sticker
          </button>
        </form>
      </div>

      {/* ── List ── */}
      <section>
        <SectionHeader
          title="Tus extras"
          action={
            <span className="rounded-full bg-pitch-500/15 dark:bg-neon-500/15 px-2.5 py-0.5 text-[10px] font-bold text-pitch-600 dark:text-neon-400">
              {extras.length}
            </span>
          }
        />
        {extras.length === 0 ? (
          <EmptyState
            title="Aún no tenés extras"
            description="Cuando aparezcan stickers Coca-Cola u otros promos, podés agregarlos arriba."
          />
        ) : (
          <ul className="space-y-2">
            {extras.map((s) => (
              <li key={s.id} className="relative">
                <StickerCard sticker={s} onToggle={toggleCollected} compact />
                <button
                  onClick={() => { if (confirm(`¿Eliminar ${s.displayCode}?`)) removeSticker(s.id); }}
                  className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 dark:border-dark-500 bg-white dark:bg-dark-800 text-gray-400 dark:text-gray-600 shadow-card hover:text-red-500 hover:border-red-300"
                  aria-label="Eliminar"
                >
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M6 6 18 18M6 18 18 6" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

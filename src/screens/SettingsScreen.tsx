import { useRef, useState } from "react";
import type { AlbumState } from "../lib/types";
import type { SyncStatus } from "../hooks/useAlbum";
import { exportToJson, importFromJson } from "../lib/storage";
import { summarize } from "../lib/stickerEngine";
import { SectionHeader } from "../components/SectionHeader";

interface SettingsScreenProps {
  state: AlbumState;
  resetAll: () => void;
  replaceState: (next: AlbumState) => void;
  isDark: boolean;
  toggleDark: () => void;
  syncStatus: SyncStatus;
  lastSynced: string | null;
  forceSync: () => void;
}

function formatSynced(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "ahora mismo";
  if (mins < 60) return `hace ${mins}m`;
  return `hace ${Math.floor(mins / 60)}h`;
}

const syncLabel: Record<SyncStatus, string> = {
  idle:    "En espera",
  syncing: "Sincronizando…",
  synced:  "Sincronizado",
  error:   "Error de sync",
};

const syncDot: Record<SyncStatus, string> = {
  idle:    "bg-ink-200",
  syncing: "bg-gold-400 animate-pulse",
  synced:  "bg-[#7AAF88]",
  error:   "bg-[#C07878]",
};

export function SettingsScreen({ state, resetAll, replaceState, isDark, toggleDark, syncStatus, lastSynced, forceSync }: SettingsScreenProps) {
  const [feedback, setFeedback] = useState<{ tone: "ok" | "err"; msg: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const total = summarize(state.stickers);

  function handleExport() {
    const json = exportToJson(state);
    const blob = new Blob([json], { type: "application/json" });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement("a");
    const name = state.albumName.replace(/[^\w\d-]+/g, "_");
    a.href = url;
    a.download = `wc26_${name}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ tone: "ok", msg: "Respaldo descargado." });
  }

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const txt    = await file.text();
    const result = importFromJson(txt);
    if (!result.ok || !result.state) {
      setFeedback({ tone: "err", msg: result.error ?? "Error al importar." });
      return;
    }
    if (!confirm(`Esto reemplazará tu progreso (${total.collected}/${total.total}). ¿Continuar?`)) return;
    replaceState(result.state);
    setFeedback({ tone: "ok", msg: "Respaldo importado." });
    e.target.value = "";
  }

  function handleReset() {
    if (confirm(`¿Resetear el álbum? Perderás ${total.collected} stickers marcados.`)) {
      resetAll();
      setFeedback({ tone: "ok", msg: "Álbum reseteado." });
    }
  }

  return (
    <div className="space-y-6 pb-6">

      {/* ── Header ── */}
      <header>
        <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600 mb-0.5">
          Ajustes
        </div>
        <h1 className="font-display text-2xl font-bold text-ink dark:text-gray-100">
          {state.albumName}
        </h1>
        <p className="mt-1 text-[10px] font-mono text-ink-300 dark:text-gray-600">
          Guardado: {new Date(state.lastSavedAt).toLocaleString()}
        </p>
      </header>

      {/* ── Feedback ── */}
      {feedback && (
        <div
          className={`px-4 py-3 text-sm font-bold stamp-card-sm
            ${feedback.tone === "ok"
              ? "bg-[#A8CDB4]/25 text-[#2A6040] dark:text-[#A8CDB4] border-[#7AAF88]/60"
              : "bg-[#DFAAAA]/25 text-[#7A2828] dark:text-[#DFAAAA] border-[#C07878]/60"
            }
          `}
          style={{ borderRadius: "3px" }}
        >
          {feedback.msg}
        </div>
      )}

      {/* ── Theme toggle ── */}
      <section>
        <SectionHeader eyebrow="Apariencia" title="Tema" />
        <button
          onClick={toggleDark}
          className="stamp-card-sm bg-paper dark:bg-dark-800 flex w-full items-center justify-between p-4 transition-shadow hover:shadow-card-lg"
          style={{ borderRadius: "3px" }}
        >
          <div className="flex items-center gap-3">
            <span
              className="flex h-9 w-9 items-center justify-center bg-ink-50 dark:bg-dark-700 text-ink dark:text-neon-400"
              style={{ borderRadius: "2px" }}
            >
              {isDark ? (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
                </svg>
              ) : (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
                </svg>
              )}
            </span>
            <div>
              <div className="text-sm font-bold text-ink dark:text-gray-100">
                {isDark ? "Modo oscuro" : "Modo claro"}
              </div>
              <div className="text-[10px] font-mono text-ink-400 dark:text-gray-600">
                Toca para cambiar
              </div>
            </div>
          </div>
          {/* Toggle pill */}
          <div
            className={`relative h-6 w-11 transition-colors duration-300 ${isDark ? "bg-neon-500" : "bg-ink-200"}`}
            style={{ borderRadius: "3px" }}
          >
            <div
              className={`absolute top-0.5 h-5 w-5 bg-paper dark:bg-dark-900 shadow transition-transform duration-300 ${isDark ? "translate-x-[22px]" : "translate-x-0.5"}`}
              style={{ borderRadius: "2px" }}
            />
          </div>
        </button>
      </section>

      {/* ── Cloud sync ── */}
      <section>
        <SectionHeader eyebrow="Nube" title="Sincronización" />
        <div
          className="stamp-card-sm bg-paper dark:bg-dark-800 p-4"
          style={{ borderRadius: "3px" }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${syncDot[syncStatus]}`} />
              <div>
                <div className="text-sm font-bold text-ink dark:text-gray-100">
                  {syncLabel[syncStatus]}
                </div>
                {lastSynced && syncStatus !== "error" && (
                  <div className="text-[10px] font-mono text-ink-300 dark:text-gray-600 mt-0.5">
                    {formatSynced(lastSynced)}
                  </div>
                )}
                {syncStatus === "error" && (
                  <div className="text-[10px] font-mono text-[#C07878] mt-0.5">
                    Revisá VITE_SYNC_TOKEN y SYNC_TOKEN
                  </div>
                )}
                {syncStatus === "idle" && !lastSynced && (
                  <div className="text-[10px] font-mono text-ink-300 dark:text-gray-600 mt-0.5">
                    Configurá VITE_SYNC_TOKEN para activar
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={forceSync}
              disabled={syncStatus === "syncing"}
              className="stamp-card-sm px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink dark:text-gray-300 disabled:opacity-40 transition-opacity"
              style={{ borderRadius: "2px" }}
            >
              Sync ahora
            </button>
          </div>
        </div>
      </section>

      {/* ── Backup ── */}
      <section>
        <SectionHeader eyebrow="Datos" title="Respaldo" />
        <div className="space-y-2">
          <button
            onClick={handleExport}
            className="stamp-card-sm bg-paper dark:bg-dark-800 flex w-full items-center justify-between p-4 transition-shadow hover:shadow-card-lg"
            style={{ borderRadius: "3px" }}
          >
            <div>
              <div className="text-sm font-bold text-ink dark:text-gray-100">Exportar JSON</div>
              <div className="text-[10px] font-mono text-ink-400 dark:text-gray-600">Descarga tu progreso completo.</div>
            </div>
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink-50 dark:bg-dark-700 text-ink dark:text-gray-400"
              style={{ borderRadius: "2px" }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" />
              </svg>
            </span>
          </button>

          <button
            onClick={() => fileRef.current?.click()}
            className="stamp-card-sm bg-paper dark:bg-dark-800 flex w-full items-center justify-between p-4 transition-shadow hover:shadow-card-lg"
            style={{ borderRadius: "3px" }}
          >
            <div>
              <div className="text-sm font-bold text-ink dark:text-gray-100">Importar JSON</div>
              <div className="text-[10px] font-mono text-ink-400 dark:text-gray-600">Restaura un respaldo previo.</div>
            </div>
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink-50 dark:bg-dark-700 text-ink dark:text-gray-400"
              style={{ borderRadius: "2px" }}
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m17 8-5-5-5 5" /><path d="M12 3v12" />
              </svg>
            </span>
          </button>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleFile} />
        </div>
      </section>

      {/* ── Danger ── */}
      <section>
        <SectionHeader eyebrow="Peligro" title="Resetear" />
        <button
          onClick={handleReset}
          className="w-full p-4 text-left text-sm font-bold transition-colors"
          style={{
            borderRadius: "3px",
            border: "2px solid #C07878",
            boxShadow: "2px 2px 0 0 #C07878",
            backgroundColor: "#DFAAAA22",
            color: "#7A2828"
          }}
        >
          Resetear álbum a 0
        </button>
      </section>

      {/* ── Info ── */}
      <section>
        <SectionHeader eyebrow="Acerca de" title="Datos del álbum" />
        <dl className="space-y-1.5">
          <Row k="Editor"           v={state.meta.publisher} />
          <Row k="Stickers totales" v={`${state.meta.totalStickers}`} />
          <Row k="Páginas"          v={`${state.meta.totalPages ?? "—"}`} />
          <Row k="Foils especiales" v={`${state.meta.specialFoilStickers ?? "—"}`} />
          <Row k="Selecciones"      v={`${state.teams.length}`} />
        </dl>
        {state.meta.notes && state.meta.notes.length > 0 && (
          <ul className="mt-3 space-y-1 text-[10px] font-mono text-ink-300 dark:text-gray-600">
            {state.meta.notes.map((n, i) => <li key={i}>· {n}</li>)}
          </ul>
        )}
      </section>

      <p className="pt-2 text-center text-[10px] font-mono text-ink-200 dark:text-gray-600">
        WC26 Tracker · No afiliado a Panini ni FIFA.
      </p>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div
      className="stamp-card-sm bg-paper dark:bg-dark-800 flex items-center justify-between px-3 py-2.5"
      style={{ borderRadius: "2px" }}
    >
      <dt className="text-sm text-ink-400 dark:text-gray-500">{k}</dt>
      <dd className="font-mono text-sm font-bold text-ink dark:text-gray-100">{v}</dd>
    </div>
  );
}

import { useState, useRef, useEffect } from "react";
import type { Note } from "../lib/types";

interface NotesScreenProps {
  notes: Note[];
  addNote: (input: { title: string; body: string }) => string;
  updateNote: (id: string, patch: { title: string; body: string }) => void;
  deleteNote: (id: string) => void;
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)  return "Ahora";
  if (mins < 60) return `Hace ${mins}m`;
  if (hours < 24) return `Hace ${hours}h`;
  if (days < 7)  return `Hace ${days}d`;
  return d.toLocaleDateString("es", { day: "numeric", month: "short" });
}

/* ── Editor ── */
interface EditorProps {
  initial: { title: string; body: string };
  onBack: (title: string, body: string) => void;
  onDelete?: () => void;
  isNew: boolean;
}

function NoteEditor({ initial, onBack, onDelete, isNew }: EditorProps) {
  const [title, setTitle] = useState(initial.title);
  const [body,  setBody]  = useState(initial.body);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isNew) bodyRef.current?.focus();
  }, [isNew]);

  function handleBack() {
    onBack(title.trim(), body.trim());
  }

  return (
    <div className="flex h-full flex-col pb-6 animate-fade-up">
      {/* Toolbar */}
      <div className="mb-5 flex items-center justify-between">
        <button
          onClick={handleBack}
          className="stamp-card-sm bg-paper dark:bg-dark-800 flex items-center gap-1.5 px-3 py-2 text-sm font-bold text-ink dark:text-gray-300"
          style={{ borderRadius: "2px" }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Notas
        </button>

        {onDelete && (
          <button
            onClick={() => { if (confirm("¿Eliminar esta nota?")) onDelete(); }}
            className="stamp-card-sm bg-paper dark:bg-dark-800 px-3 py-2"
            style={{ borderRadius: "2px" }}
            aria-label="Eliminar nota"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
              className="text-[#C07878] dark:text-red-400">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
          </button>
        )}
      </div>

      {/* Title */}
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título"
        className="mb-3 w-full bg-transparent font-display text-2xl font-bold text-ink dark:text-gray-100 placeholder:text-ink-200 dark:placeholder:text-dark-500 outline-none"
        maxLength={80}
      />

      <div className="mb-4 h-[2px] bg-ink-100 dark:bg-dark-600" />

      {/* Body */}
      <textarea
        ref={bodyRef}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Escribe tu nota aquí…"
        className="flex-1 w-full resize-none bg-transparent text-sm leading-relaxed text-ink-600 dark:text-gray-300 placeholder:text-ink-200 dark:placeholder:text-dark-500 outline-none"
        style={{ minHeight: "280px" }}
      />

      <div className="mt-2 text-right text-[10px] font-mono text-ink-200 dark:text-dark-500">
        {body.length} caracteres
      </div>
    </div>
  );
}

/* ── List view ── */
export function NotesScreen({ notes, addNote, updateNote, deleteNote }: NotesScreenProps) {
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [editInitial, setEditInitial] = useState({ title: "", body: "" });

  function openNew() {
    setEditInitial({ title: "", body: "" });
    setEditing("new");
  }

  function openExisting(note: Note) {
    setEditInitial({ title: note.title, body: note.body });
    setEditing(note.id);
  }

  function handleBack(title: string, body: string) {
    if (editing === "new") {
      if (title || body) addNote({ title, body });
    } else if (editing) {
      if (title || body) updateNote(editing, { title, body });
      else deleteNote(editing);
    }
    setEditing(null);
  }

  function handleDelete() {
    if (editing && editing !== "new") deleteNote(editing);
    setEditing(null);
  }

  if (editing !== null) {
    return (
      <NoteEditor
        initial={editInitial}
        onBack={handleBack}
        onDelete={editing !== "new" ? handleDelete : undefined}
        isNew={editing === "new"}
      />
    );
  }

  return (
    <div className="space-y-4 pb-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="text-[9px] font-bold uppercase tracking-[0.28em] text-ink-400 dark:text-gray-600 mb-0.5">
            FIFA WC26 · Panini
          </div>
          <h1 className="font-display text-2xl font-bold text-ink dark:text-gray-100">Notas</h1>
        </div>
        {notes.length > 0 && (
          <span
            className="px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-ink dark:text-gray-300 stamp-card-sm"
            style={{ borderRadius: "2px" }}
          >
            {notes.length}
          </span>
        )}
      </div>

      {/* Nueva nota */}
      <button
        onClick={openNew}
        className="stamp-card flex w-full items-center gap-3 bg-ink dark:bg-dark-700 p-4 text-left transition-opacity hover:opacity-90"
        style={{ borderRadius: "3px" }}
      >
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center bg-cream-200 dark:bg-dark-500 text-ink dark:text-gray-300"
          style={{ borderRadius: "2px" }}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
        </span>
        <div>
          <div className="text-sm font-bold text-cream-100 dark:text-gray-100">Nueva nota</div>
          <div className="text-[10px] font-mono text-cream-400 dark:text-gray-500">
            Jugadores, intercambios, recordatorios…
          </div>
        </div>
      </button>

      {/* Empty state */}
      {notes.length === 0 && (
        <div
          className="flex flex-col items-center justify-center stamp-card-sm bg-paper dark:bg-dark-800 px-6 py-14 text-center"
          style={{ borderRadius: "3px" }}
        >
          <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"
            className="mb-3 text-ink-200 dark:text-dark-500">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          <p className="font-display text-base font-bold text-ink-400 dark:text-gray-500">
            Sin notas todavía
          </p>
          <p className="mt-1 text-sm text-ink-300 dark:text-gray-600">
            Anotá stickers que necesitás, contactos de intercambio o cualquier recordatorio del álbum.
          </p>
        </div>
      )}

      {/* Notes list */}
      {notes.length > 0 && (
        <ul className="space-y-2.5">
          {notes.map((note) => (
            <li key={note.id}>
              <button
                onClick={() => openExisting(note)}
                className="w-full text-left stamp-card-sm bg-paper dark:bg-dark-800 p-4 transition-all hover:shadow-card-lg active:scale-[0.99]"
                style={{ borderRadius: "3px" }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    {note.title ? (
                      <div className="truncate font-display text-base font-bold text-ink dark:text-gray-100">
                        {note.title}
                      </div>
                    ) : (
                      <div className="truncate font-display text-base font-bold text-ink-200 dark:text-gray-600 italic">
                        Sin título
                      </div>
                    )}

                    {note.body && (
                      <p className="mt-1 line-clamp-2 text-sm text-ink-400 dark:text-gray-500 leading-relaxed">
                        {note.body}
                      </p>
                    )}

                    <div className="mt-2 text-[10px] font-mono font-medium text-ink-200 dark:text-dark-500">
                      {formatDate(note.updatedAt)}
                    </div>
                  </div>

                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"
                    className="mt-1 shrink-0 text-ink-200 dark:text-dark-500">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

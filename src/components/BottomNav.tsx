import type { Tab } from "../lib/types";

interface BottomNavProps {
  current: Tab;
  onChange: (tab: Tab) => void;
  isDark: boolean;
}

const tabs: { id: Tab; label: string; icon: JSX.Element }[] = [
  {
    id: "home",
    label: "INICIO",
    icon: <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1Z" />
  },
  {
    id: "search",
    label: "FICHAS",
    icon: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </>
    )
  },
  {
    id: "catalog",
    label: "ÁLBUM",
    icon: (
      <>
        <path d="M4 5h16" /><path d="M4 12h16" /><path d="M4 19h16" />
      </>
    )
  },
  {
    id: "notes",
    label: "REPES",
    icon: (
      <>
        <rect x="9" y="9" width="13" height="13" rx="2" />
        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
      </>
    )
  },
  {
    id: "settings",
    label: "AJUSTES",
    icon: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3h0a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8v0a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z" />
      </>
    )
  }
];

export function BottomNav({ current, onChange, isDark }: BottomNavProps) {
  void isDark;
  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-30"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="mx-auto max-w-md">
        <nav className="flex items-stretch bg-ink dark:bg-dark-950 shadow-nav dark:shadow-nav-dark">
          {tabs.map((t) => {
            const active = current === t.id;
            const isCenter = t.id === "catalog";
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChange(t.id)}
                aria-current={active ? "page" : undefined}
                className={`relative flex flex-1 flex-col items-center justify-center gap-1 py-3 transition-colors
                  ${active
                    ? "text-cream-200 dark:text-neon-400"
                    : "text-ink-400 dark:text-dark-500 hover:text-ink-200 dark:hover:text-gray-400"
                  }
                `}
              >
                {/* Active dot above icon */}
                {active && (
                  <span className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-8 bg-cream-200 dark:bg-neon-400 rounded-full" />
                )}

                <svg
                  width={isCenter ? "22" : "20"}
                  height={isCenter ? "22" : "20"}
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={active ? "2.3" : "1.8"}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={`transition-transform ${active ? "scale-110" : ""} ${isCenter && active ? "text-cream-100" : ""}`}
                >
                  {t.icon}
                </svg>
                <span className={`text-[9px] font-bold tracking-widest ${isCenter ? "font-extrabold" : ""}`}>
                  {t.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

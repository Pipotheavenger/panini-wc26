<div align="center">

# 📒 Panini WC26 Tracker

### Tu álbum digital del FIFA World Cup 2026

[![Deploy](https://img.shields.io/badge/Live%20Demo-%F0%9F%8C%8D%20mundial.hommy.app-brightgreen?style=for-the-badge)](https://mundial.hommy.app)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![Vercel](https://img.shields.io/badge/Vercel-Deployed-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com)

</div>

---

PWA mobile-first para llevar el control completo de tu álbum Panini FIFA World Cup 2026. Marca las figuritas que conseguiste, controlá los duplicados, buscá por número, navegá por grupos o alfabéticamente, y sincronizá tu progreso en la nube.

> **⚠️ Estado de datos:** la estructura del álbum (960 figuritas, 48 selecciones × 20 slots, 20 slots de introducción) está **verificada oficialmente** por Panini. Los **nombres de jugadores** son placeholders marcados `verified: false` hasta que Panini publique el checklist nominal oficial.

---

## 🌟 Demo en vivo

**[https://mundial.hommy.app](https://mundial.hommy.app)**

---

## 📱 Pantallas

### 🏠 Home — Resumen del álbum

```
┌─────────────────────────────────┐
│  FIFA WC26 · Panini             │
│  Mi álbum WC26 ✏️               │
│                                 │
│     ╭──────────╮                │
│     │   ●●●   │  42%           │
│     │  ●   ●  │  403 / 960    │
│     │   ●●●   │                │
│     ╰──────────╯                │
│                                 │
│  [  403  ]  [  557  ]          │
│  Conseguidas   Faltantes        │
│                                 │
│  ─── Casi llenas ───────────   │
│  🇦🇷 ARG ████████░░  18/20     │
│  🇧🇷 BRA ████████░░  18/20     │
│  🇩🇪 GER ███████░░░  17/20     │
│                                 │
│  ─── Últimas conseguidas ────  │
│  [ARG 7] [BRA 1] [ESP 14] ...  │
└─────────────────────────────────┘
```

- **Anillo de progreso** con porcentaje central animado
- **2 KPI cards** (conseguidas / faltantes)
- **Sección "Casi llenas"** — equipos a 1–3 figuritas del completado
- **Polaroids horizontales** de las últimas figuritas marcadas
- Nombre del álbum editable con tap directo

---

### 🔍 Fichas — Búsqueda rápida

```
┌─────────────────────────────────┐
│  FIFA WC26 · Panini             │
│  Fichas                         │
│                                 │
│  ┌─────────────────────────┐   │
│  │ 🔍  ARG 7               │   │
│  └─────────────────────────┘   │
│                                 │
│  [Todos] [Faltantes] [Conseguidos] │
│                                 │
│  ─── Resultados  1 ──────────  │
│                                 │
│  ┌──────────────────────────┐  │
│  │ ▌ ARG 7 · Jugador 6     │  │
│  │   Argentina · Grupo A    │  │
│  │              ✓ Tengo    │  │
│  └──────────────────────────┘  │
└─────────────────────────────────┘
```

- Búsqueda por **número de figurita** (ej: `ARG 7`, `7`, `BRA 1`)
- Filtros **Todos / Faltantes / Conseguidos**
- Resultado instantáneo (sin botón de buscar)
- Cards con borde de color: 🟢 verde = falta · 🔴 rojo = la tengo

---

### 📖 Álbum — Navegación completa

```
┌─────────────────────────────────┐
│  FIFA WC26 · Panini             │
│  Álbum                          │
│                                 │
│  🔍 Filtrar selección…          │
│                                 │
│  Orden [Mundial] [A–Z]  [Todas][Tengo][Faltan] │
│                                 │
│  GA  Grupo A                    │
│  ├─ 🏴 ARG · Argentina  85%  ▼ │
│  │   ├─ ARG 1  Escudo (Foil) ✓ │
│  │   ├─ ARG 2  Jugador 1    ✗  │
│  │   └─ ...                     │
│  ├─ 🏴 AUS · Australia  60%  ▶ │
│  ├─ 🏴 CAN · Canada     45%  ▶ │
│  └─ 🏴 COL · Colombia   70%  ▶ │
│                                 │
│  GB  Grupo B                    │
│  ├─ 🏴 BRA · Brasil     90%  ▶ │
│  └─ ...                         │
└─────────────────────────────────┘
```

- Vista **por grupos** (Mundial) o **A–Z** (alfabético)
- Buscador de selección en tiempo real
- Filtro **Todas / Tengo / Faltan** junto al orden
- Expansión por equipo con barra de progreso individual
- También accesible: **sección Introducción** (FWK 00–19)

---

### 🎴 Repetidas — Control de duplicados

```
┌─────────────────────────────────┐
│  Repetidas                      │
│                                 │
│  [  12  ]  [  28  ]            │
│  Distintas   Total reps         │
│                                 │
│  ─── Escudos ─────────────────  │
│  ARG 1 · Escudo (Foil)  × 2    │
│  BRA 1 · Escudo (Foil)  × 3    │
│                                 │
│  ─── Jugadores ───────────────  │
│  ARG 7 · Jugador 6      × 1    │
│  ESP 9 · Jugador 8      × 2    │
│                                 │
│  [ 📋 Copiar lista ]            │
│  [ 🗑️ Resetear repetidas ]      │
└─────────────────────────────────┘
```

- Contador de repetidas por figurita (botones `+` / `−`)
- Categorizado por tipo (escudos, fotos de equipo, jugadores)
- **Copiar al portapapeles** para compartir con otros coleccionistas
- Reset masivo preservando las figuritas del álbum

---

### ⚙️ Ajustes — Configuración y respaldo

```
┌─────────────────────────────────┐
│  Ajustes                        │
│                                 │
│  ○ Modo oscuro  ●              │
│                                 │
│  ─── Sincronización ──────────  │
│  ✅ Sincronizado · hace 2m      │
│  [ 🔄 Sincronizar ahora ]       │
│                                 │
│  ─── Datos ───────────────────  │
│  [ ⬇️ Exportar JSON ]           │
│  [ ⬆️ Importar JSON ]           │
│                                 │
│  ─── Peligro ─────────────────  │
│  [ 🗑️ Resetear álbum ]          │
└─────────────────────────────────┘
```

- Modo claro / oscuro con persistencia
- Sync en la nube (Redis) con estado visual en tiempo real
- **Export/Import JSON** para respaldo manual
- Reset completo con confirmación

---

### 🏆 Celebración — Álbum completo

Cuando marcás la **última figurita** del álbum:

```
┌─────────────────────────────────┐
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
│ ░  ⚽  🌟  🎊  🏆  ⭐  🎉  ░ │
│ ░        confetti               ░ │
│ ░   🎊  ⭐  ⚽  🌟  🎉      ░ │
│ ░                               ░ │
│ ░         🏆                   ░ │
│ ░  FIFA World Cup 2026         ░ │
│ ░                               ░ │
│ ░   ¡ÁLBUM COMPLETO!          ░ │
│ ░                               ░ │
│ ░    ⭐⭐⭐⭐⭐              ░ │
│ ░  Pegaste todas las figuritas ░ │
│ ░  ¡Sos el campeón del álbum!  ░ │
│ ░                               ░ │
│ ░   [ ¡A celebrar! 🎉 ]       ░ │
│ ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░ │
└─────────────────────────────────┘
```

- **300+ partículas** de confetti con física real (gravedad, rotación, resistencia del aire)
- 3 oleadas de explosión: central → desde arriba → segunda central
- Trofeo 🏆 con animación elástica y glow dorado
- Texto dorado con shimmer animado
- Se cierra solo o con tap · Solo se dispara una vez al completar

---

## 🚀 Tech Stack

| Capa | Tecnología |
|------|-----------|
| Framework | React 18 + TypeScript 5 |
| Build | Vite 5 |
| Estilos | Tailwind CSS 3 (tokens custom) |
| Persistencia local | `localStorage` versionado (schema v2) |
| Sincronización | Redis (Upstash/Railway) vía Vercel API Routes |
| Deploy | Vercel (Fluid Compute) |
| Sin dependencias de UI | Cero librerías de componentes |

---

## 🏗️ Arquitectura

```
panini-wc26/
├── api/
│   └── state.ts              # Vercel serverless: GET/PUT estado → Redis
│
├── public/
│   └── manifest.webmanifest  # PWA manifest
│
└── src/
    ├── data/
    │   ├── seed.verified.json     # Datos oficiales (48 selecciones, grupos, meta)
    │   └── seed.unverified.json   # Plantillas de slots (marcados [Unverified])
    │
    ├── lib/
    │   ├── types.ts               # Interfaces TypeScript
    │   ├── stickerEngine.ts       # Construcción de los ~960 stickers + migraciones
    │   ├── storage.ts             # localStorage namespaced (key: panini-wc26-tracker:v1)
    │   └── cloud.ts               # GET/PUT contra /api/state (Redis)
    │
    ├── hooks/
    │   └── useAlbum.ts            # Hook principal — todo el estado + sync
    │
    ├── components/
    │   ├── StickerCard.tsx        # Card de figurita (toggle, contador +/−)
    │   ├── PolaroidCard.tsx       # Variante horizontal (recién conseguidas)
    │   ├── BottomNav.tsx          # Navegación por tabs
    │   ├── ProgressRing.tsx       # SVG ring animado
    │   ├── CelebrationOverlay.tsx # 🏆 Animación de álbum completo
    │   ├── ConfirmModal.tsx       # Modal de confirmación
    │   ├── SectionHeader.tsx
    │   ├── StatBadge.tsx
    │   └── EmptyState.tsx
    │
    ├── screens/
    │   ├── HomeScreen.tsx         # Dashboard
    │   ├── SearchScreen.tsx       # Búsqueda por número
    │   ├── CatalogScreen.tsx      # Álbum completo (grupos / A–Z)
    │   ├── DuplicatesScreen.tsx   # Control de repetidas
    │   ├── ExtrasScreen.tsx
    │   └── SettingsScreen.tsx     # Config, sync, backup
    │
    ├── App.tsx                    # Root: routing por tabs + detección álbum completo
    ├── main.tsx
    └── index.css                  # Tailwind + keyframes de animaciones
```

### Flujo de datos

```
Inicio
  └─ loadState() (localStorage)
        └─ migrateState() ──► buildInitialState() si no hay datos
              │
              ▼
        useAlbum() hook
              │
    ┌─────── setState() ──────────────────────┐
    │                                          │
    ▼                                          ▼
pullFromCloud()              cada cambio de usuario:
  (nube gana siempre)          saveState() local
                               + pushToCloud() con debounce 2.5s
```

---

## ⚙️ Setup local

### Prerequisitos

- Node.js 18+
- npm 9+
- (Opcional) Redis para sync en nube

### Instalación

```bash
git clone https://github.com/Pipotheavenger/panini-wc26.git
cd panini-wc26
npm install
npm run dev
```

Abre `http://localhost:5173`. La app funciona completamente offline — Redis es opcional.

### Variables de entorno (sync en nube)

```bash
# .env.local
REDIS_URL=redis://...   # Upstash, Railway, o cualquier Redis compatible
```

Sin `REDIS_URL`, la app opera solo con `localStorage`.

### Scripts disponibles

```bash
npm run dev        # Servidor de desarrollo con HMR
npm run build      # Build de producción en /dist
npm run preview    # Sirve el build localmente
npm run typecheck  # tsc --noEmit
```

---

## 📊 Modelo de datos

```ts
interface Sticker {
  id: string;           // "ARG-07" | "FWK-05"
  displayCode: string;  // "ARG 7"  | "FWK 05"
  title: string;        // "Lionel Messi" | "Jugador 6" (placeholder)
  team: string | null;  // "ARG" | null (intro/especiales)
  section: string;      // "team:ARG" | "intro"
  category: "player" | "team-photo" | "badge" | "stadium"
           | "history" | "calendar" | "extra" | "promo"
           | "intro"   | "unknown";
  verified: boolean;    // false hasta checklist oficial
  collected: boolean;
  duplicates?: number;  // copias extras (sin contar la del álbum)
  createdAt: string;    // ISO 8601
  updatedAt: string;
  note?: string;
}
```

### Distribución de stickers

| Sección | Slots | Total |
|---------|-------|-------|
| Introducción (FWK 00–19) | 20 | 20 |
| 48 selecciones × 20 slots | 20/eq | 960 |
| **Total** | | **980** |

---

## 🔄 Sincronización en nube

```
App ──GET──► /api/state ──► Redis
     ◄──────  JSON state  ◄────

App ──PUT──► /api/state ──► Redis
  (debounce 2.5s tras cada cambio)
```

- La **nube siempre gana** al inicio (source of truth)
- Push con debounce de 2.5 segundos para no saturar Redis
- Estado de sync visible: `idle` / `syncing` / `synced` / `error`
- Si no hay Redis: la app corre al 100% en modo local

---

## 📦 Deploy en Vercel

```bash
# Login y deploy inicial
vercel

# Producción
vercel --prod

# Variables de entorno necesarias
vercel env add REDIS_URL
```

El archivo `api/state.ts` se despliega automáticamente como **Vercel Serverless Function**.

---

## 🗂️ Actualizar datos cuando Panini publique el checklist

### Opción A — Actualizar el seed (recomendado)

1. Completá `src/data/seed.unverified.json` con los nombres reales y `verified: true`
2. Subí `SCHEMA_VERSION` en `src/lib/storage.ts`
3. `npm run build && vercel --prod`

### Opción B — Import JSON en la app

En **Ajustes → Importar desde JSON**: cargá un JSON exportado desde otra instancia o un checklist oficial formateado. No requiere redeploy.

> **Importante:** mantené los IDs estables entre versiones (`ARG-07`, `FWK-05`, etc.). Si el IDs cambian, usá `migrateState()` en `stickerEngine.ts` para remapear y preservar el progreso del usuario.

---

## 🎨 Sistema de diseño

### Paleta

| Token | Valor | Uso |
|-------|-------|-----|
| `cream-200` | `#F0E8D2` | Fondo página (light) |
| `paper` | `#FFFEF9` | Superficie de cards |
| `ink` | `#1C1208` | Texto e iconos |
| `dark-900` | `#09090F` | Fondo (dark mode) |
| `pitch-500` | `#10b981` | Conseguidas (verde) |
| `flag-500` | `#f43f5e` | Faltantes (rojo) |
| `neon-400` | `#CAFF33` | Acentos dark mode |

### Componente StickerCard

```
┌────────────────────────────────┐
│ ▌  ARG 7 · Jugador 6          │  ◄─ borde verde = la tengo
│    Argentina · Grupo A         │     borde rojo  = me falta
│               ✓ Tengo         │
└────────────────────────────────┘

Con contador de repetidas:
┌────────────────────────────────┐
│ ▌  ARG 7 · Jugador 6          │
│    Argentina · Grupo A         │
│    [ − ]  × 2  [ + ]  ✓      │
└────────────────────────────────┘
```

---

## 📋 Features completos

- [x] Dashboard con progreso global, por grupo y por equipo
- [x] Búsqueda por número de figurita
- [x] Filtros: Todos / Faltantes / Conseguidos
- [x] Álbum completo navegable (por grupos mundialistas o A–Z)
- [x] Filtro de estado en el álbum (Todas / Tengo / Faltan)
- [x] Sección de Introducción (FWK 00–19)
- [x] Control de duplicados con contadores +/−
- [x] Copia de lista de repetidas al portapapeles
- [x] Modo claro / oscuro
- [x] Sincronización en nube (Redis) con debounce
- [x] Export / Import JSON
- [x] Animación de celebración al completar el álbum 🏆
- [x] PWA ready (manifest incluido)
- [x] Sin dependencias de componentes UI externos

---

## ⚖️ Aviso legal

Proyecto independiente, sin afiliación con Panini ni FIFA.  
*FIFA World Cup 2026™* y *Panini®* son marcas registradas de sus respectivos dueños.

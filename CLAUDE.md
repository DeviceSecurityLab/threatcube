# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

ThreatCube is a **local-first, browser-only** threat-modeling app (no backend). It visualizes a 4D
STRIDE model — `Asset × Interface × STRIDE × Risk` — as a rotatable 3D cube. The authoritative
product spec is `spec.md`; consult it before changing domain shapes, the 3D encoding, or exports.

## Commands

```bash
npm run dev          # Vite dev server (falls back to :5174 etc. if :5173 is taken)
npm run build        # tsc -b (typecheck) then vite build — run this to verify a change compiles
npm test             # Vitest, single run
npm run test:watch   # Vitest watch
npm run lint         # ESLint
npm run format       # Prettier write over src

npx vitest run src/tests/stride.test.ts      # one test file
npx vitest run -t "does not duplicate cells"  # tests matching a name
```

`@/` is a path alias for `src/` (configured in both `vite.config.ts` and `tsconfig.app.json`).

## Architecture

**Layered, with a framework-free domain core.**

- `src/domain/` — pure TypeScript, no React/Dexie imports. Types, STRIDE generation, risk/status
  encoding, seed data, summary aggregation. Tests import these directly without a browser.
- `src/db/` — `dexie.ts` (IndexedDB schema) + `repositories.ts` (thin table wrappers, plus
  `replaceAll`/`clearAll`/`seedDatabase`/`ensureSeeded`).
- `src/store/useProjectStore.ts` — **Zustand store is the in-memory single source of truth.**
  Every mutating action writes to Dexie *and* updates store state; components read from the store,
  never from Dexie directly. The store is memory-only, so a full page reload re-hydrates from
  IndexedDB via `App` → `store.init()` → `ensureSeeded()` (which seeds the sample project on first
  run). `src/store/selectors.ts` holds the shared `filterCells` logic used by both cube and table.

**Key invariants and cross-cutting decisions:**

- **STRIDE generation** (`domain/stride.ts` `generateStrideCells`) is idempotent: keyed by
  `assetId+interfaceId+stride`, it never creates duplicates and only fills missing categories. It
  runs both at runtime (`store.addRelation`) and while building seed data. Changing it affects both.
- **Relation deletion** offers archive vs. delete (`store.deleteRelation(id, mode)`): archive marks
  the six cells `not_applicable` (soft delete); delete removes them — but only if no *other*
  relation still backs the same asset/interface pair.
- **Cube geometry lives in one place**: `src/components/cube/layout.ts` (`SPACING`, `computeBounds`,
  `cellPosition`). Meshes, `CubeFrame`, `CellGuides`, and `AxisLabels` all consume it — adjust
  spacing/bounds there, not in individual components.
- **Risk colors are shared** between three.js materials and HTML badges/legend via
  `RISK_COLORS` in `domain/risk.ts` (also mirrored in `tailwind.config.js`). Keep them in sync.
- **Exports are pure** `ProjectSnapshot → string` functions in `src/export/` (json/csv/markdown),
  covered by `src/tests/export.test.ts`. The Markdown format is specified in spec.md §9.

**3D code-splitting (don't break it):** `CubePage` is `React.lazy`-loaded in `src/app/routes.tsx`,
and `vite.config.ts` `manualChunks` isolates three.js / R3F / drei into a `three` chunk so it loads
only on `/cube`. Do **not** import anything from `src/components/cube/` into non-cube code paths, or
three.js gets pulled back into the main bundle.

## Testing notes

The seed data targets a specific demo risk distribution (Critical 5 / High 8 / Medium 10 / Low 6),
and `src/tests/export.test.ts` asserts those exact counts. Editing `domain/seedData.ts` will likely
require updating those assertions.

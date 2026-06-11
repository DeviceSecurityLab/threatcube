# ThreatCube

> See threats Excel cannot show. Visualize **Asset × Interface × STRIDE** risk in 3D.

A local-first web app for STRIDE threat modeling that moves beyond the 2D matrix into a
rotatable 3D cube. Built for embedded medical devices, product security, secure boot,
firmware/code-signing, and manufacturing/service workflows.

- **X-axis** Assets · **Y-axis** Interfaces / Data flows · **Z-axis** STRIDE category
- **Color** = risk level · **Size** = risk score · **Shape/opacity** = status

## Stack

React + Vite + TypeScript · React Three Fiber (Three.js) · Zustand · Dexie.js (IndexedDB) ·
Tailwind CSS · Vitest. No backend — all data lives locally in the browser.

## Scripts

```bash
npm install      # install dependencies
npm run dev      # start the dev server
npm run build    # typecheck + production build
npm test         # run unit tests (STRIDE generation, exports)
npm run lint     # eslint
npm run format   # prettier
```

The app seeds an **Embedded Medical Device** sample project on first run. Use the **Export**
screen to download JSON/CSV/Markdown, import a saved JSON project, reload the sample, or reset.

## Structure

```
src/
  domain/    types, STRIDE generation, risk encoding, seed data, summary
  db/        Dexie schema + repositories
  store/     Zustand project store + filter selectors
  export/    JSON / CSV / Markdown generators
  components/ layout, ui, cube (3D), editor, tables
  pages/     Dashboard, Cube, Table, Assets, Interfaces, Relations, Export
  tests/     Vitest unit tests
```

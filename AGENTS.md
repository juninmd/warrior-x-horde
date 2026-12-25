# AGENTS.md

Warrior X Horde Arcade: unified browser arcade in TypeScript/Vite hosting three games — **Warrior x Horde** (survivor shooter), **Tower Defense** (Neon Defense) and **Agar** (Kernel.io / Neon-Phage) — plus an Android Capacitor target.

## Stack

- Shell: TypeScript (strict), Vite, vanilla DOM menu/router
- Warrior: Canvas 2D + PixiJS v8 WebGL layer with Canvas2D fallback
- Tower Defense: React 19 + Tailwind CSS 4 + Canvas 2D + Web Audio API
- Agar: vanilla ES modules + Canvas 2D + optional Socket.IO multiplayer
- Tests: Vitest with JSDOM, Playwright for E2E
- Package manager: pnpm 10.33.2 (`packageManager`), Node 22 in CI
- Mobile: Capacitor (`capacitor.config.ts`, `android/`)

## Commands

- Install: `pnpm install` (CI: `pnpm install --frozen-lockfile`)
- Dev: `pnpm run dev`
- Build: `pnpm run build` (`tsc --noEmit && vite build`)
- Lint: `pnpm run lint` (`eslint src`)
- Typecheck: `pnpm run typecheck`
- Test: `pnpm test` (watch) or `pnpm run coverage` (single run, 100% thresholds on tracked modules)
- E2E: `pnpm run e2e` (Playwright, `tests/e2e`)
- Android: `pnpm run cap:android` (build, sync, open Android Studio)

## Structure

- `index.html` + `src/main.ts`: arcade shell entry; root `/` always renders the initial game selector
- `src/arcade/`: `app.ts` (router/history/mount-unmount lifecycle/back button), `registry.ts` (lazy-loaded games), `menu.ts`, `arcade.css`
- `public/sw.js` + `sw-precache.ts`: offline support, registered in `src/main.ts` (production only); the build fills in the file list and the cache version, never edit them by hand
- `src/games/<id>/index.ts`: per-game adapter exporting `mount(container) => { destroy() }`; injects markup and `<style data-arcade-style>` and tears everything down
- `src/games/warrior/`: Warrior markup + adapter; engine stays in `src/game.ts` (`initWarriorGame` / `teardownWarriorGame`)
- `src/games/tower-defense/`: ported Neon Defense React HUD, `game/GameEngine.ts`, systems, sprites, maps/skins, `SoundManager.ts`
- `src/games/agar/`: ported Kernel.io `js/` runtime (with `runtime.js` lifecycle tracker) and `css/`
- `src/game.ts`: Warrior loop (`deltaTime` physics and rendering)
- `src/game-lifecycle.ts`: tracks/aborts Warrior rAF, timers and listeners on teardown
- `src/renderer.ts`, `src/pixi-layer.ts`, `src/gameState.ts`, `src/entities.ts`, `src/boss-ai.ts`, `src/enemy-ai.ts`, `src/perks.ts`, `src/shop*.ts`, `src/rewards.ts`, `src/*-art.ts`, `src/hud.ts`, `src/ui-*.ts`: Warrior systems
- `tests/`: unit tests (`game-lifecycle.test.ts` covers arcade lifecycle); `tests/e2e/arcade-menu.spec.ts` covers menu, all 3 games, return/switch and deep links
- `art/unused/`: sprites and sounds that no game loads; kept in the repo, never published. Only put files in `public/` that the code requests
- `docs/screenshots/`: sample screenshots; `docs/evidence/`: unification evidence. `ROADMAP.md`: planned work

## Conventions

- Lint: ESLint with the standard config. Typecheck runs strict.
- Coverage: 100% lines, functions, branches and statements on tracked modules (`src/arcade/**`, `src/games/**` and `src/main.ts` are covered by Playwright E2E instead).
- Use `v8 ignore` only for visual-only code that JSDOM cannot verify (gradients, audio fallbacks), with a short reason.
- Performance: avoid `new` inside loops. Use the existing pools (`Soldier`, `Particle`, `FloatingText`) and reused module-level arrays. Prefer `OffscreenCanvas` for static heavy rendering.
- Keep rules in code: boss and perk hooks go through `getMods()`; rewards go through `src/rewards.ts` only.
- Lifecycle: every game must cancel rAF/timers/intervals, remove global listeners, stop audio and remove canvases/styles on `destroy()`. New resources go through `GameLifecycle` (Warrior) or `gameRuntime` (Agar); Tower Defense destroys engine/React/audio explicitly.
- Storage namespaces stay isolated: Warrior `crowd*`/`wxhIntroSeen`, Tower Defense `neon-defense:*`, Agar `neon_phage_*`.

## Gotchas

- Do not commit `.env`, keys or `.pem` files. Never print secrets.
- Root `/` is the menu; deep links use `#warrior-x-horde`, `#tower-defense`, `#agar` or `?game=<id>`.
- `window.__wxh` (cheats, `goToLevel`, `forceBoss`, `killBoss`) exists only in DEV builds; `window.__arcade` exposes menu control for tests.
- `pixi.js/unsafe-eval` is imported because of the CSP. Keep it.
- Canvas layers stack in `.game-canvas-wrapper`: `#gameCanvas` < `#pixiCanvas` < `#hudCanvas`. Without WebGL, the Canvas2D path runs.
- Right column and bottom-left are reserved for Warrior's DOM shop rail and SUPER button; `#arcade-back-btn` is fixed top-left above all games.
- `src/game.ts` auto-initializes standalone only when not hosted by the arcade shell (`data-arcade-view`); adapters call `initWarriorGame()` / `teardownWarriorGame()`.
- E2E screenshots go to `test-results/screenshots`. Set `PW_CHROMIUM` to use a custom Chromium binary.

<!-- base-actions-main-policy -->
## GitHub Actions — padrão obrigatório (@main)

- Referencie as actions internas sempre pelo branch, nunca por SHA:
  - `uses: juninmd/base-actions/<action>@main`
  - `uses: juninmd/base-actions/.github/workflows/<arquivo>.yml@main`
- Não fixe `@<sha>` em `juninmd/base-actions`: a atualização é centralizada no
  `main` e passa a valer no próximo run.
- PRs cujos checks não iniciam por billing/spending limit são mesclados pelo bot central
  `juninmd/base-actions/.github/workflows/auto-merge-billing-blocked.yml`.
  Para impedir o merge automático de um PR, aplique a label `do-not-merge`.

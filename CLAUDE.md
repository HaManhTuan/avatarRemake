# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

"Khu Câu Cá": a desktop browser fishing game in TypeScript + Vite, Canvas 2D and plain DOM, no game engine and no runtime dependencies. UI text, code comments, test names and project documents are in Vietnamese.

## Commands

Node 22+. There is no linter or formatter; `typecheck` is the static check.

```sh
npm ci && npx playwright install chromium firefox
npm run dev          # game at Vite's URL; /preview.html shows the scenes, /ui-preview.html the UI
npm run typecheck    # root tsconfig, then src/core/tsconfig.json (no DOM lib)
npm test             # Vitest unit tests (excludes e2e and sim)
npm run test:sim     # simulation tests in tests/sim, separate config
npm run test:e2e     # builds dist + dist-test, then Playwright on Chromium and Firefox
npm run build

# one unit test file, or one test by name (names carry ticket ids such as TC-T1.5)
npx vitest run tests/core/world.test.ts
npx vitest run -t "TC-T1.5"

# one e2e spec: build first, because Playwright only serves what is already in dist/ and dist-test/
node scripts/build-both.mjs && npx playwright test tests/e2e/travel.spec.ts --project=chromium -g "name"
```

E2E needs ports 4317 (production build) and 4318 (test build) free.

## Architecture

One frame loop in `src/main.ts` wires the layers: `session.tick()` → `session.view()` → `renderer.draw(view, …)` for the canvas and `renderPanel(view)` for the DOM.

- **`src/core`**: all game rules, pure TypeScript with no DOM (ADR 0001; the compiler and `tests/core/boundary.test.ts` enforce it). `createGame` in `game.ts` is the only entry point: `dispatch(command)`, `tick()`, `view()`, `snapshot()`. Clock and RNG are injected, so tests and simulations control time and randomness.
  - Rules live in `activities/`, one `Activity` per group. Each command has a `Rule` with `can` / `run`; `view().can` and `dispatch` share `can`, so a disabled button and a rejected command cannot disagree. `can` must not mutate state.
  - `run` returns an `Outcome` (`events`, `persist`); `persist: true` is what triggers a save.
  - A new command means a new member of `Command` in `types.ts` plus a rule in an activity registered in `createGame`.
  - `data/` holds the tables. `data/scenes.ts` is the single source for scene geometry (walk areas, click targets, NPCs, fishing spots); `world.ts` turns it into movement.
- **`src/platform`**: `session.ts` is the only path that changes state, so autosave is never skipped; also localStorage save store and click input. `session.stop()` after a crash keeps a half-updated state from overwriting a good save.
- **`src/art`**: draws characters and scenes with Canvas commands (ADR 0004, which replaces the pixel-layer approach of ADR 0002). Code outside imports only from `art/index.ts`. `layout.ts` derives object positions from the core scene data, so clickable things do not get their own coordinates here.
- **`src/render`**: draws one frame from `view()`; also holds presentation-only state (gait, bus ride, day/night sky). While the bus ride plays, `main.ts` locks the whole frame and drops commands.
- **`src/ui`**: DOM HUD and panels, window scaling (`fit.ts`). `screens.ts` maps the open panel to a screen. Build elements with `h()` from `dom.ts`; text never goes through `innerHTML`. Several finished UI modules are not wired into the game yet.

Coordinate systems: core works in 480x240; art and the canvas frame work in 960x480 (core × 2).

## Constraints

- The page must run under the CSP in `tests/setup.ts`: same-origin only, no inline scripts or styles. That is why the loading screen logic is a separate `public/boot.js`.
- `window.__gameTest` and the `?seed=` parameter exist only in `--mode test` builds; an e2e test checks that the production bundle does not contain them.
- E2E specs import `test` and `expect` from `tests/setup.ts`, which fails any test that logs a console error. `tests/e2e/helpers.ts` derives click positions from `SCENES`, so layout changes should not need new coordinates in tests.
- Imports include the `.ts` extension; `noUncheckedIndexedAccess` is on.
- All art is original, drawn in code; nothing is copied from another game.
- Saves live in localStorage, so the deployed domain must not change once shared (ADR 0003: Cloudflare Pages with a password middleware; `functions/` does not exist yet).

## Project documents

- `GLOSSARY.md`: use its terms (for example the central scene is "Phố" in text although its code key is `village`).
- `artifacts/specs/`, `designs/`, `plans/`, `tickets/`: requirements, design and ticket order for the current task. `avatar_khu_c_u_c_mvp_game_spec.md` at the root is the original idea note; the SPEC in `artifacts/specs/` wins where they differ.
- `artifacts/handoffs/`: current state and open items.
- Delivery runs through the `wf` plugin (`/wf:status` shows where things stand). Only `*.md` files under `artifacts/` are committed, apart from the exceptions in `.gitignore`.

Work branches from and merges into `dev`.

## Git rules

- **Never run `git push`** (any remote, any branch, including `--force`, tags and branch deletion), and do not push indirectly through `gh`, a skill or a script (for example `/wf:ship` or `gh pr create` on an unpushed branch). The user pushes.
- When a step would need a push, stop and give the user the command to run.

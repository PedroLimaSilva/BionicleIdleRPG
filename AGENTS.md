## Cursor Cloud specific instructions

This is a single-service, client-side-only React + TypeScript idle RPG. No backend, no database, no external APIs. All persistence is via browser `localStorage`.

### Key commands

See `README.md` for the full list. The most common ones:

| Task         | Command                                                         |
| ------------ | --------------------------------------------------------------- |
| Dev server   | `yarn dev` (serves at `http://localhost:5173/BionicleIdleRPG/`) |
| Lint         | `yarn lint`                                                     |
| Unit tests   | `yarn test:ci`                                                  |
| Build        | `yarn build`                                                    |
| E2E tests    | `yarn test:e2e` (requires Playwright browsers installed)        |
| Format check | `yarn format:check`                                             |

### Non-obvious caveats

- **Node version**: The project requires Node.js v20 (see `.nvmrc`). Run `nvm use` before any commands.
- **Base path**: The app is served under `/BionicleIdleRPG/` (not root `/`). Always navigate to `http://localhost:5173/BionicleIdleRPG/` when testing.
- **Yarn classic**: This project uses Yarn 1.x (classic). Do not use `yarn set version` or Yarn Berry features.
- **Architecture rules**: Read `AGENT_GUIDELINES.md` before making code changes — it documents strict layer separation, state management patterns, and domain invariants.
- **3D models**: GLB files in `public/` are loaded asynchronously via React Three Fiber. The 3D canvas uses a portal pattern (`#canvas-mount`).
- **E2E snapshots**: Playwright visual regression tests produce platform-dependent screenshots. For deterministic results, use `yarn test:e2e:docker` (requires Docker). Running `yarn test:e2e` natively will likely produce snapshot mismatches.
- **PWA banner in E2E**: Hidden by default in test mode. Force visible via `setupGameState(page, state, { pwaBanner: 'needRefresh' | 'offlineReady' })` (sets `E2E_PWA_BANNER`). See `e2e/pwaUpdateBanner.spec.ts`.
- **Environment variables**: No secrets or runtime env vars are required. Normal development and production builds work without any `.env` file. The only optional knobs are **`VITE_PUBLIC_POSTHOG_KEY`** and **`VITE_PUBLIC_POSTHOG_HOST`** at build time, which enable the optional anonymous telemetry pipeline via PostHog (user consent still required); see `docs/TELEMETRY.md`.
- **Pre-commit formatting**: `yarn install` sets up Husky; staged files are auto-formatted with Prettier before each commit (`lint-staged`). CI still runs `yarn format:check` on the full tree.
- **pstack**: This repo enables the [pstack](https://github.com/cursor/plugins/tree/main/pstack) plugin at project scope in [`.cursor/settings.json`](.cursor/settings.json). Use `/poteto-mode` for rigorous engineering work. Run `/setup-pstack` once to pick models.
- **Pull requests**: Before creating or updating a PR into `master`, read and follow [`.cursor/skills/open-pull-request/SKILL.md`](.cursor/skills/open-pull-request/SKILL.md). Use the body from [`.github/pull_request_template.md`](.github/pull_request_template.md), pick exactly one `release/*` label per [`docs/PR_LABELS.md`](docs/PR_LABELS.md), and apply it with `EditPullRequestLabels`.
- **Updated character GLBs**: When the user adds or re-exports a rig under `public/`, read and follow [`.cursor/skills/update-character-glb/SKILL.md`](.cursor/skills/update-character-glb/SKILL.md). Run `yarn animation-clip-inspect <glb>` and sync [`characterAnimationInventory.ts`](src/rendering/3d/CharacterScene/characterAnimationInventory.ts).

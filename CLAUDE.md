# CLAUDE.md — Word Quest

Word game for kids (two children share a device): themed Word Search, a Bookworm-style mode called Word Worm, and a Wordle-style Word Guess, with profiles, points, titles, badges, a Word Book and kid-friendly definitions. React 19 + TypeScript + Vite + Tailwind v4 + Motion. No backend; data lives in localStorage.

## Commands

```bash
npm run dev        # port 5520
npm run validate   # typecheck + lint + format:check + unit tests — run before committing
npm run test:e2e   # Playwright smoke tests (starts the dev server)
```

## Hosting

- Live on the tailnet, port 443 (the full address is on its Springboard tile), and inside the Tater Tot Academy hub at
  :8453/word-quest/ (same build; `base: './'` makes it work under that path).
- Deploys and the LaunchAgent use devkit (`~/Documents/development/projects/devkit`, private; its tools
  are on PATH in `~/.local/bin`). Moved onto it 2026-12-07.
- `npm run deploy` builds and runs `deploy-static word-quest`, which copies `dist/` to `~/Sites/word-quest/`
  and prints the bundle name. Hard-reload after; compare that bundle name (`assets/index-<hash>.js`)
  with `curl -s http://127.0.0.1:5530/`.
- LaunchAgent `com.webdevmario.word-quest` (template in `scripts/launchd/`) runs devkit's `serve-spa` on
  127.0.0.1:5530 for `~/Sites/word-quest`. `index.html` and `sw.js` are served no-cache, so the PWA picks up a new deploy on its next check. Install or reinstall after changing the template:
  `install-agent com.webdevmario.word-quest`.
- `tailscale serve --bg http://127.0.0.1:5530` (443) and `--https=8453 --set-path=/word-quest` add HTTPS. Logs: `~/Library/Logs/word-quest/serve.log`.

## Architecture

- `src/game/` is pure TypeScript with no React. Put rules, scoring and generation here and test them with a seeded RNG (`seededRng`). Every function that uses randomness takes an `rng` argument.
- `src/store/appStore.ts` holds one `AppData` object. Change it only through `updateData()`, normally via `src/store/actions.ts`. Actions return `Rewards` (new badges, new title, whether the word is new to the Word Book) so screens can celebrate.
- `src/services/storage.ts` is the only file that touches localStorage. Bump the key and add a migration in `normalizeData` when the schema changes.
- `src/fx/fxBus.ts` drives celebrations. Game code calls `celebrate()`, `queueBadges()`, `titleReveal()` and `say()` (short hint/warning bubbles); `<FxLayer />` draws them. Sounds are synthesized in `fx/sound.ts`, so there are no audio files.
- Word Worm board: column-major `columns[c][r]`, row 0 at the top, odd columns shifted half a tile down. `neighbors()` encodes that. Tiles keep an `id` so React/Motion can animate gravity.
- Navigation is a small context (`app/nav.tsx`), not a router. Game screens are lazy-loaded in `app/App.tsx`.
- Word Worm fire difficulty lives in `game/wordworm/rules.ts`; Word Guess rules, scoring and the daily word in `game/wordguess/guess.ts`. The word of the day is once per player per day: `game/wordguess/daily.ts` holds the rules, `profile.daily` saves progress so it resumes, and `recordGuessGame` ignores a second daily result.
- PWA: `vite-plugin-pwa` in `vite.config.ts` precaches the build, fonts and `public/dict/*.txt`, so all modes play offline (service worker only in `npm run build`/`preview`). Updates wait until the home screen (`setSafeToReload` in `services/pwa.ts`). `app/useInstall.ts` decides whether to show "Add to home screen". Regenerate icons with `npm run icons:build`.
- Word Search deliberately hides each word's point value; points only show when a word is found.

## Code standards

Rules: `~/Documents/claude/projects/code-standards/core.md`. `npm run format` writes the shared Prettier formatting (110
characters). `npm run validate` runs types, lint (Oxlint, shared rules; ESLint is gone), formatting and tests before every commit,
and GitHub runs it plus the build on every PR. The pre-commit hook lints and formats the staged files.

- Say it when something fails: `SaveNotice` when the device refuses to save, `ErrorScreen` when a screen breaks or its code
  doesn't download, and the word card tells "no meaning yet" apart from "couldn't look it up".

## Conventions

- Strict TypeScript, no `any`. `@/` alias for imports.
- Tailwind utilities for layout. Materials and animations (`.wood`, `.paper`, `.tile`, `.tray`) live in `src/styles/index.css`.
- On Word Worm tiles, keep positioning on the outer `motion.div` and effects on the inner `.tile`. CSS animations on `.tile` set `transform` and would override Motion's positioning.
- Copy is written for kids: short, warm, plain verbs, sentence case.
- Tests sit next to source files (`*.test.ts`). The jsdom setup clears localStorage after each test.

## Open work

- (2026-12-24) Code standards: shared settings and messages when something fails (branch `claude/standards`). Dependencies
  are up to date (2026-12-24).

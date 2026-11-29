# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Bit Cryptic World is an interactive puzzle adventure island game with cryptic crossword clues. It has **two separate applications** in one repo:

1. **Island Map Game** (`index.html` at root, ~10,200 lines) — A standalone vanilla JS/HTML/CSS game where players explore an SVG island map, visit locations, solve cryptic clues, read stories, fish, decorate a house, and unlock achievements. Core systems live in `js/` as IIFE singletons. Served as a static site under `bitcryptic.org/world`.

> **Launch is governed by `..\RELEASE_PLAN.md`** (approved 2026-08-07) — read it before planning work here, and `..\PROJECT_STATUS.md` for what currently exists. World ships first (milestone M6). As of 2026-08-07 optional accounts, cloud sync, Playwright E2E and a 6-job CI all exist and are committed on `main`, unpushed. New player-facing copy is batched for Joshua's G3 sign-off in `..\COPY_REVIEW_G3.md` — do not ship new strings before it is signed.

2. **Cryptic Croc Daily Game** (`src/` directory) — A React 18 + Tailwind CSS app (Create React App) with a daily cryptic clue puzzle featuring a crocodile mascot, plus a Word Play Guide page. Deployed to GitHub Pages.

3. **`game/`** — A pre-built Vite bundle of a previous version. Referenced by `game/index.html` with hashed asset filenames.

## Build and Dev Commands

```bash
npm run verify     # THE GATE: check:syntax + check:clues + check:spoilers
npm run test:e2e   # Playwright, 108 tests across 12 specs (serves the repo with scripts/serve.cjs)
npm start          # Run the React daily-game dev server (port 3000)
npm run build      # Build the React daily game to /build
npm test           # Run Jest tests (react-scripts test, watch mode)
npm run deploy     # Build + deploy the React daily game to GitHub Pages
```

The root `index.html` island game has no build step: edit, then serve the repo root with `node scripts/serve.cjs [port]` (default 4174, no caching, loopback only). Do not use `python -m http.server` for tests; its one connection per file made parallel workers time out.

### Tests and CI (they exist — do not assume otherwise)

`.github/workflows/ci.yml` runs 6 jobs; branch protection points at the roll-up **`ci`** job:

| Job | Checks |
|---|---|
| syntax | every shipped script parses — 29 of them, including the inline blocks inside the monolith |
| content | 12 location clues + 39 story and lesson clues validated, both freeze proofs |
| spoilers | all 8 `.vercelignore` exclusions still present |
| e2e | 108 Playwright tests: `smoke`, `hardening`, `sync-coverage`, `guest-nudge`, `account-settings`, `fish-log-cap`, `lessons-and-anatomy`, `questline`, `polish`, `home-designer`, `start-and-admin`, `map-roads-and-yacht` |
| security | secret scan (`service_role`, `GOCSPX-`, `re_`) |
| ci | roll-up; fails if any of the above fails |

Run `npm run verify` after any change to the monolith, `js/` or `scenes/` — a syntax error inside an inline block is otherwise invisible until the page is loaded.

## Architecture: Island Map Game

### Module Pattern
All core systems in `js/` use the IIFE singleton pattern, exposing globals:
- `BCWAudio` — Web Audio API synthesized sounds (no audio files), location-based music themes
- `BCWSettings` — Settings panel UI with tabs, syncs with other systems
- `BCWAccessibility` — ARIA labels, keyboard navigation, reduced motion, high contrast, font scaling
- `BCWAchievements` — Category-based unlock system with toast notifications
- `BCWSave` — localStorage export/import with version tracking; owns `ALL_KEYS` and the 300-entry fish-log cap
- `BCWAnalytics` — Privacy-first anonymous event tracking
- `BCWHints` — Progressive hints with difficulty-scaled timers
- `BCWTutorial` — Guided onboarding overlay, split into phase 1 (orient/docks) and phase 2 (map movement)
- `BCWDesigner` — In-game SVG element editor (Ctrl+Shift+D)
- `BCWAccount` — Sign-in entry point and account surfaces; published as a global so they can render
- `BCWClueAnatomy` / `clueAnnotations.js` — Interactive clue-anatomy engine (see below)
- `bc-config.js` — Supabase URL + anon key. **Two copies exist** (here and `bitcryptic-org/assets/js/`) and they must agree; the platform repo's `check:config` fails the build if they drift.

### Accounts and cloud sync

Sign-in and cloud saves are **not** implemented in this repo. Both games load the
shared modules from the deploy repo at runtime by root-absolute path
(`/shared/auth/bc-auth.js`, `bc-sync.js`, `bc-auth-ui.js`); the source lives in
`..\bitcryptic-org\shared\auth\` and its tests run in that repo's CI.

**The platform sync contract:** *every* code path that persists progress to
localStorage must also schedule a debounced `window.BCSync?.schedulePush('world')`.
If you add a new writer, add the push — `e2e/sync-coverage.spec.ts` is what
catches you when you forget, and a missed site means a player silently loses that
category of progress on another device.

Accounts are always optional. The game must remain fully playable signed out;
the guest nudge fires once, ever, via the shared `BCAuthUI.guestNudge('world')`
helper (guard key `bc-guest-nudge:world`) — never hand-roll a second toast.

### Story Scene System
Scene files in `scenes/` populate a global `STORY_SCENES` object. Keys follow `{location}_{step}` pattern (e.g., `forest_0`, `beach_1`). Each scene is an SVG string with animated backgrounds, narrative text, puzzle content, and choices.

### Persistence
All game state uses localStorage with prefixed keys:
- `bitcryptic_` prefix: progress, unlocked_codes, house, fishing
- `bcw_` prefix: audio_settings, accessibility, settings, achievements, analytics, tutorial_complete, tutorial_p1, tutorial_p2, anatomy_taught

`BCWSave`'s `ALL_KEYS` list is the canonical set — export, import, deletion and
cloud sync all read from it. **Adding a new persisted key means adding it to
`ALL_KEYS`**, or it silently escapes backup, export and account deletion.

Story progress uses save schema **v2** (per-story beat position, so leaving and
re-entering a story resumes where you were) with a lossless v1 migration.

### Look, layout and the home designer (2026-11-16)
- `js/look-next.css` + `js/look-next.js` (`BCWLook`) are the default look; every rule is scoped to `body.look-next`. `?look=classic` turns it off for the tab (sessionStorage, never a save key), `?look=next` turns it back on. Tests that need the old HUD pills boot with `?look=classic`.
- **Nothing that animates every frame goes inside `svg.island-svg`.** A moving shape there repaints the whole map, blurs included (measured 14 fps without a GPU). Moving map dressing gets its own element beside the SVG: `#ln-foam` (own layer, stepped) and `#ln-weather` (transform-only boxes). `e2e/polish.spec.ts` guards it. Measure with a 2 second `requestAnimationFrame` count in headless Chromium before and after any new map effect.
- There is no orientation picker. `autoOrientation()` picks from the screen shape; `bcw_orientation` is written only by the Settings toggle and wins when present. Values: `landscape` / `portrait`.
- `js/home-designer.js` (`BCWHomeDesign`) + `js/home-designer.css` layer palette tabs, thumbnails, room depth and the progress chip over the house editor in the monolith. It stores nothing. Free-placed items carry `rw`/`rh` (room inner size when placed) so they scale on another screen; position maths uses the room's `clientWidth`/`clientHeight`, not its bounding rect (4px border).
- A story step may name its art with `scene:`; a reordered story carries `rev` so a stale bookmark restarts it.
- **The opening is one scene in two chapters (2026-11-17).** `INTRO_STORY` is the storm and the rescue only; its complete button unlocks the Docks silently and calls `startStory('docks')`, so the player reaches the first clue without stopping at the map. `STORIES.docks` holds all the teaching: the two halves, the Reward example, the Docks warm-up, then the note's clue. There is no lessons question. Tutorial phase 1 shows only to a player who closed the opening early (intro done, docks not done, no story open); finishing the docks story marks it seen.
- **The Docks story clue is a hidden word** (approved 2026-08-31). No beat before it may tell the player to read anything backwards as the way in; the mirror line on the note is an unmentioned secret. `e2e/polish.spec.ts` guards this.
- `keepStoryControlsInView()` scrolls a long beat's controls into the panel once they appear and never pushes the start of the text off the top. Each beat resets the panel scroll.
- **A new save opens on the start scene, and it waits (2026-11-17).** `prepareStartScene()` runs under the loading screen: whole island framed, `#intro-sky` up, `body.intro-cinematic` hiding the HUD and `.loc-label`, `#start-card` with one Begin button. Nothing starts until Begin. A story step with `sky: 'storm'` keeps the storm up (the two beats at sea); the first step without it calls `clearIntroSky()`, which fades the sky and dives the camera to the pier behind the panel. `closeStory()` always calls `clearIntroSky(true)`. `#intro-sky` sits at z-index 240, under the story panel. A test that needs the map on a blank save must click `#start-begin` first.
- **Story text is word by word by default** (`getTextPace()`), by Joshua's call on 2026-11-17: sentence reveal looked bad. Do not change the default back; the other paces stay in Settings.
- **Admin codes: Settings, Admin Code, `applyAdminCode()`.** `unlock` opens every non-secret location; `secret` also saves `SECRET_PLACE_CODES` and spawns the secret places. Case and outer spaces ignored. Neither marks a story complete. `secret` saves POG for the yacht with the `pog` look switched off, and never BOSTON. They ship to players and are readable in source: a convenience, not a lock. The `?debug=1` Developer Tools section is separate and unchanged.

### Lessons are "show me", and nobody is asked (2026-11-17)
Joshua: "The lessons or no lessons is strange... it should not be a choice." Do not bring back a lessons question, pill or Settings switch. He signed the design off on 2026-11-17.
- **No line says a clue has a fixed number of parts** (Joshua, 2026-11-17: indicators are optional, and a harder clue has several that work on each other). The frame to teach from: a definition and some wordplay; indicators say what the wordplay does. The one-time note in `js/clueAnatomy.js` `maybeTeach` says exactly this.
- **Skill order:** Docks hidden words (LEAF), Forest anagrams (TALES), Cafe initial letters (TEA), Town reversals (STAR), then the rest. Each place teaches the trick its own story asks for. `LEGEND_SKILLS` and the `tutorial:` pointers in `js/clueAnnotations.js` say the same.
- **Shape of a lesson:** `TUTORIALS[loc].steps` is exactly `[puzzle, complete]`. The puzzle `text` is a lead-in plus the clue and nothing about method. `teach` (lines) unfolds under the clue, inside `#story-text`, on the first wrong answer or hint (`unfoldLesson`). The complete step shows `cleanText` (the opening words of `text`) after a clean solve and `text` otherwise. `lessonAided` holds that for the session only.
- **Flow:** first arrival opens the lesson (`maybeAutoOpenLesson`, once per place, `bcw_auto_lesson_seen`); its last button reads `Begin Story` and starts the story when that story is still to come (`lessonLeadsInto`). A lesson taken again opens with the teaching shown.
- **The Docks carries its own warm-up** (`inStory: true`): `STORIES.docks` has a `warmup` step and a `warmup_done` step, filled from `TUTORIALS.docks` right after both tables exist, so the frozen clue is written once. They become `puzzle` / `narrative` steps with `lessonId: 'docks'`. `collectSolvedClues` skips them.
- **Done lessons** live in `progress.completedLessons` (inside `bitcryptic_progress`, so no new storage key), never in `completedStories`, which several counts read as stories. `isLocationCleared` needs both. `isStoryComplete('_tutorial_x')` reads it.
- **The clue freeze is keyed by place**, so moving a lesson turns `check:clues` red even when every clue is byte-identical. Only Joshua regenerates it. Prove a move is pure relocation by comparing hashes with the key ignored, and hand him the command.

### Map roads, the yacht, scene levels (2026-11-17)
- **Roads are a table, not markup.** `ROAD_NODES` (island coordinates: world y minus 500), `ROAD_KINDS` (stone, dirt, foot, trail, sand), `ROADS` (`from`, `to`, `via`, `kind`, `needs`) and `ROAD_PADS` sit before `isUnlocked`; `buildRoadNetwork()` draws them into `#road-network` as three layers (border, fill, mark) under ONE group opacity, so crossings never stack. To move or add a road, edit the table: never hand-place a `<path>`. A road shows when every place in `needs` is unlocked (`applyRoadState`); a secret place's spawn function must call `applyRoadState()` after `unlockLocation`. `roadStartPoint` returns world coordinates. `e2e/map-roads-and-yacht.spec.ts` fails if a road end leaves its place.
- **The yacht is one boat, and she is a superyacht** (Joshua, 2026-11-17, from two reference photos; he rejected a sailing yacht with a white boom). Map marker (`spawnYacht`: long white hull, three decks of dark glass, helipad, short radar mast with domes, red ensign, blue underwater lights), panel icon (motor yacht), maze (`renderYachtMaze`: stepped white hull from the floor extents, waterline, radar arm and domes, blue light under the waterline) and `scenes/yacht.js` (seen from the top of the radar mast) all draw the same boat. No sailing rig anywhere. The story text still says "mast" and "crosstrees": read them as the radar mast and its instrument arm. Captain Maddie has no approved model and is never drawn.
- **Scene levels.** `npm run levels` measures every scene (shapes, colours, planes, loops, eased share, tempos) against the floor in `design/scene-levels.json`; `npm run check:levels` is in `verify` and fails when a HELD location slips. Every location is held as of 2026-11-17: 162 of 162 scenes at level. The standard is in `design/STYLE.md` "Levels": the look of the workshop, the detail of the house. Raising a scene is additive: no text, clue or cast change. After a batch, add the location to `held`.
- `scripts/render-scenes.cjs OUTDIR [keys]` renders all 162 scenes (it used to skip home, pond and yacht).
- **Workshop shots share one bench.** `wsBench(49, 451)` everywhere; `workshop_7` is the same bench seen further right (`wsBench(-70, 275)`, running off the frame), never a short table of its own. The Docks pier shots (`docks_0`, `docks_1`) are open water: no shore grass there. The Town square has no branch hanging into its sky (Joshua, 2026-11-17).
- **Some frames are bare or still on purpose, and their own comments say so.** `wreck_8` (no glow, no spotlight, no centring), `hidden_end_4` and `hidden_end_17` (only the lamp moves: dressing there goes through `hexGStill`, which drops every animation), `hidden_end_5` (a face: nothing but soft water and seabed behind it), `hidden_end_7` (the stack of pages is perfectly square, so it gets no wear). Read a scene's comment before dressing it. `hidden_end_4`, `hidden_end_5` and `hidden_end_17` are declared close-ups in `design/scene-levels.json` for that reason.
- **Round-nine helper families** (2026-11-17, additive dressing, one prefix per file): `wkx*` in `scenes/wreck.js` (and the raised `wCabin`), `pd*` additions in `scenes/pond.js`, `lairPassage` / `lairCave` / `lairNook` in `scenes/lair.js`, `moon*` additions in `scenes/moon.js`, `sky*` in `scenes/skyship.js`, `hdx*` (cold room and square) and `hex*` (ending, wreck deck) in `scenes/hidden.js`. In `hidden.js` every addition sits in a `<g data-hdx>` or `<g data-hex>` group.
- **The Mystic Peak is one drawing.** `advPeak()` in `scenes/adventure.js` draws the mountain for `adventure_3`, `adventure_6` and `observatory_0` (`scenes/observatory.js` calls it). Its dressing (`advPeakDress`) shows in all three, and `observatory_0` lays marks over it that are placed by that geometry: move the peak and both files must move together.

### CSS
- `js/enhancements.css` — Mobile responsiveness (breakpoints: 768px, 480px), accessibility styles, settings/achievements/hints/tutorial panel styles
- Root `index.html` `<style>` block — All island map styles (locations, panels, HUD, toolbar, minimap, animations)
- Touch targets are 44px minimum; `@media (pointer: coarse)` adjustments for mobile

### Key UI Classes
- `.location` — Clickable island map spots
- `.detail-panel`, `.story-panel`, `.terminal-panel` — Modal dialogs
- `.toolbar`, `.toolbar-btn` — Quick-access location bar
- `.minimap` — Viewport indicator
- `.reduced-motion`, `.high-contrast` — Body-level preference classes
- `.keyboard-nav *:focus` — Gold outline for keyboard users

## Architecture: React App (src/)

- `src/App.js` — HashRouter with two routes: `/` (CrypticCrocGame) and `/indicators` (WordPlayIndicators)
- `src/bitCrypticGame.js` — Main daily clue game component
- `src/components/WordPlayIndicators.js` — Cryptic clue type reference guide
- `src/components/ui/button.jsx` — Shadcn-style button using class-variance-authority
- `src/lib/utils.js` — `cn()` helper (clsx + tailwind-merge)
- Tailwind configured with CSS variable-based HSL color system in `tailwind.config.js`

## Editing Scenes

Scene SVGs use `<animate>` tags, gradient defs, and blur filters. When editing:
- Maintain the `STORY_SCENES['location_step']` assignment pattern
- SVGs use `viewBox` for responsive scaling
- Test animations in-browser — CSS `@keyframes` and SVG `<animate>` are both used
- Designer mode (Ctrl+Shift+D) allows real-time SVG element positioning in the running game

## CLUE APPROVAL RULE (read this first)

**Never add, compose, or reword a cryptic clue anywhere in this project without Joshua's explicit approval.** Propose the clue text with its full parse and wait for sign-off before editing files. Mechanical bug fixes are fine; clue content is not. Bonus-challenge clues must never duplicate clues used in the stories. All clue decisions since 2026-07-03 are recorded in `data/clue-drafts-2026-07-03.json` (approvals, vetoes, rewordings, reserved/spare clues).

**This is now machine-enforced, by two manifests.** `npm run check:clues` fails CI
with a before/after diff on any change to either:

- `data/clue-freeze.json`: the 12 location clues written as a `clue:` property
  (the `showClueChallenge` ones). Clue text and answer only; their hints are not hashed.
- `data/story-clue-freeze.json` (2026-11-17): the 29 `STORIES` puzzle steps and the
  10 `TUTORIALS` practice clues, whose clue sits inside the step's `text`. Clue,
  answer, hint and wrong-answer replies. Until this existed a reworded story clue
  passed the gate. Narration around the clue is not frozen, so beats can move.

That is deliberate. When Joshua *has* approved a change, update only the manifest
the change belongs to:

```bash
node scripts/ci/check-clues.mjs --update           # location clues
node scripts/ci/check-clues.mjs --update-stories   # story and lesson clues
# then commit the manifest WITH the change
```

Never run either flag to make a red build go green. A failing freeze check means
either you changed a clue you should not have, or you have an approval to record.

## Clue Anatomy Engine

`js/clueAnatomy.js` + `js/clueAnnotations.js` let a player tap a word in a clue to
reveal its role (definition = amber, indicator = mint, fodder = sand), then tap
again for a deeper explanation, with a one-time coach mark.

The critical property: **clue strings are never modified.** Annotations are stored
separately, keyed to the clue, and the roles are wrapped in at render time. That
is what keeps the freeze proof above intact. Do not "improve" this by baking
markup into a clue string.

44 of the 52 July parses are live (merged 2026-09-01): every story clue, the 10
Learn tutorials and 3 others. The 9 bonus-challenge parses still wait on Joshua's
sign-off in `data/anatomy-review-2026-07.md` and on wiring `showClueChallenge`'s
`clue:` path into `annotate()`. Un-annotated clues render exactly as before.

## Deployment

The island game is live at **https://bitcryptic.org/world**. The old
`joshuaroll.github.io/BitCryptic/` and the `BitCryptic-deploy/` gh-pages repo no
longer serve the game — they are branded 302 redirects only. Do not publish there.

**Never hand-copy the deploy, and never run `vercel` from this repo.** The site is
composed from the source repos by one script in the deploy repo:

```bash
cd ..\bitcryptic-org
npm run check:compose    # dry run — writes nothing, shows what would change
npm run deploy:world     # composes world + shared into bitcryptic-org/world/
```

It copies from an explicit manifest (not a wildcard), runs the deploy gauntlet
in-process, and then **prints** `vercel --prod` and stops. Joshua runs that
command. Hand-copying is what previously shipped `world/js/` without account.js,
bc-config.js, clueAnatomy.js and clueAnnotations.js — four silent 404s and no
sign-in button on a page that otherwise looked fine — and what let 480 KB of
`scenes/mockups` accumulate in the deploy.

`.vercelignore` excludes notes/, data/, backups/, src/, and every other dev file
containing answers or secret codes — **never remove those exclusions**; it is the
only thing keeping puzzle answers off the live site, and `check:spoilers` fails
CI if any of the 8 go missing.

## Pets

`js/pets.js` (`BCWPets`) — five creatures, one per clue device, caught by solving
and housed in the cottage. Puffle-shaped (caught not bought, live at home, light
care, they *do* something) with Neopets species identity.

Three rules, all enforced by `npm run check:pets`:

1. **A hinted solve never earns a pet.** Same rule as mastery and the Menagerie:
   hinted is exposure, not understanding.
2. **Feeding never says "wrong".** Each pet's device cheese delights it; any
   other is eaten politely with a nudge naming the device. The pairing is the
   lesson, not a test.
3. **No neglect mechanic, ever.** No hunger bar, no decay, no timer. A pet must
   never punish a player for putting the game down.

Pets are not furniture: no snap cell, no drag, no save position, ground floor
only. `renderPets()` runs inside `renderHouse()`. There is deliberately **no
homophone pet** (cut by Joshua). Adding a species means adding its device cheese
to `CHEESE_TYPES` too, or `check:pets` fails.

## Scene consistency: cast kit, tokens, Studio, lint

- `scenes/approved-cast.js` is generated (`node scripts/build-approved-cast.cjs` after
  `node ../Bit_Cryptic_Character_Models/render.cjs`). Place figures with
  `bcApprovedPlace(name,pose,x,floorY,height,flip,{shadow,helmet})`; it emits the contact
  shadow. A held prop goes between `bcApprovedHold(...).behind` and `.front` so the hands
  close over it (Fredward's `cradle` / `hold` poses). `helmet:` dresses the approved
  Fredward for dive scenes; never bring back the legacy suit.
- `design/tokens.json` (W3C DTCG) holds cast scale ratios, motion, and the art style (biome palettes,
  light, outline, depth, contact). After editing it run `npm run art:tokens`.
- `scenes/art-kit.js` (`bcArt`) is the prop library + style engine: props placed by contact point,
  items seated with `bcArt.on(anchors.top, ...)`. Rules: `design/STYLE.md`; `npm run check:kit` gates it.
- `tools/scene-studio/studio.html` is the visual placement editor + QA board; see its README.
- `npm run lint:scenes` checks every scene against the scene-art rules; errors fail `verify`.

## Bonus Challenge System

`showClueChallenge(opts)` (index.html, near showGameModal) renders a solvable clue inside a modal: brand-styled input, stepped "Need a hint?" reveals, parse shown only on solving. Every post-story location action uses it — no action may print a clue's answer outright. The observatory's Stargaze challenge also embeds a draggable telescope sky (`telescopeHtml()` + `initTelescope()`).

## Daily Clue System (React app — currently deprioritized)

- Clue database: `src/data/dailyClues.js` — 30 verified clues with hints, types, and difficulty ratings
- Selection: `getDailyClue(dateString)` uses days-since-epoch modulo the pool, so every clue is reached in rotation; rollover is local midnight (component remounts on date change)
- Persistence: `bitcryptic_daily_{YYYY-MM-DD}` in localStorage saves solved state, attempts, guess history
- Streaks: `bitcryptic_daily_streak` tracks current/longest streaks
- `src/data/dailyClues.test.js` machine-verifies all clue wordplay (anagram letter math, hidden-word contiguity, enumerations, definition-substring, rotation coverage) — keep it passing
- Daily-clue content expansion is on hold per Joshua ("we do not need daily clues now")

## Clue Archive

`data/clue-archive.json` is the master archive of every cryptic clue in the game. **It is currently stale** (predates the 2026-07 clue overhaul) and needs regenerating from live sources; until then, `data/clue-drafts-2026-07-03.json` is the accurate ledger of recent clue changes. Before modifying or removing any clue from the game, ensure it's preserved in one of these files.

## Audio System Notes

`BCWAudio` synthesizes all sounds via Web Audio API oscillators — there are no audio files. Audio context is lazy-initialized on first user interaction (browser autoplay policy). Separate gain nodes control master, music, SFX, and ambient channels.

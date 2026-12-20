# Homepage Skeleton Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a static Astro site for the owner's portfolio: a dark homepage with a dated list of projects, a project page with the same layout for every project, and an About page. Each project is one folder that the site finds on its own. Three draft example modules ship with it, and it deploys to Cloudflare Pages.

**Architecture:** An Astro content collection (`src/content/projects/<id>/index.mdx`) provides the projects. Its header schema lives in a plain TS module, so tests can exercise it outside Astro. All logic that Astro doesn't need (labels, sorting, draft filtering, placeholder checks, game and model code) lives in plain `.ts` files and is tested with Node's built-in test runner. Build-output tests read the generated HTML in `dist/` and `dist-drafts/`. Demos are `.astro` components inside each project folder, and the project page loads them through `import.meta.glob`, so a demo's scripts ship only on that project's page.

**Tech Stack:** Node ≥ 24 (Homebrew), Astro (latest stable), @astrojs/mdx, `node:test`, plain TypeScript/JavaScript and canvas. No other packages.

**Spec:** `docs/superpowers/specs/2026-12-20-homepage-design.md` (visual reference: `docs/superpowers/specs/2026-12-20-homepage-mockup.html`)

## Global Constraints

- **No dependency is added or installed without the owner's explicit yes.** Every `brew install` or `npm install` step is a STOP. Before running it, ask the owner in one line what it adds and why, and wait for a yes. The only approved-in-principle dependencies are: Node (Homebrew), `astro`, `@astrojs/mdx`. Anything else needs a fresh question.
- Static output only (`output: 'static'`). Nothing runs on a server.
- Cloudflare Pages: at most 25 MiB per file. The example model stays under 100 KB.
- Colours (CSS variables in `src/styles/global.css`): `--bg #0d1117`, `--surface #161b22`, `--border #21262d`, `--border-strong #30363d`, `--text #c9d1d9`, `--muted #8b949e`, `--faint #6e7681`, `--heading #f0f6fc`, `--ml #58a6ff`, `--game #7ee787`, `--writeup #d2a8ff`. Colour is used only for project types, plus the CV link in the top bar (`--ml`).
- Sans-serif system font stack throughout. Dark theme only.
- Must work at 360 px wide with no horizontal scrolling.
- TS files run directly under Node's type stripping. Use only erasable syntax (no `enum`, no namespaces, no parameter properties) and import local files with explicit `.ts` extensions.
- Copy fixed by the spec: filter labels `All`, `ML`, `Games`, `Write-ups`; type labels `ML`, `Game`, `Write-up`, joined with ` · `; demo label `live demo`; fact box labels `Problem`, `Stack`, `Result`; back link `← All projects`; empty state `First projects coming soon.`; top-bar items `Projects`, `About`, `CV (PDF)`, `GitHub`, `LinkedIn`.
- Steps that need the owner's GitHub or Cloudflare login are written out in `docs/DEPLOY.md`. The executor does not perform them.

## Review Focus

1. **A project header with a missing or invalid field** (no `summary`, `types: []`, unknown type `"rl"`): the build fails with a message that names the field. Pinned in Task 4 (schema tests).
2. **A `demo:` value naming a file that doesn't exist** (a typo like `demo.astro` instead of `Demo.astro`): the build fails and names the project and the missing path, instead of quietly rendering a page with no demo. Pinned in Task 2 (`resolveDemo` tests).
3. **A visitor without JavaScript, or a filter for a type with no projects:** every row is visible in the HTML by default, and filter buttons appear only for types that have at least one visible project. Pinned in Task 4 (build tests).
4. **A date like `2027-03-01` viewed from a US time zone:** it still shows as `Mar 2027`, not `Feb 2027`, because formatting uses UTC. Pinned in Task 2.
5. **Drafts leaking into production:** draft projects get no row and no page in `dist/`, and a heavy demo's script never appears on the homepage. Pinned in Tasks 4–6 (build tests).

---

### Task 1: Toolchain, repository and empty Astro project

**Files:**
- Create: `.gitignore`, `package.json`, `astro.config.ts`, `tsconfig.json`, `src/pages/index.astro` (temporary stub), `tests/smoke.test.ts`

**Interfaces:**
- Produces: npm scripts used by every later task:
  - `dev` = `astro dev`
  - `build:site` = `astro build`
  - `build` = `node scripts/check-site.ts && astro build` (the script itself arrives in Task 3; until then `build` is not run)
  - `test` = `node --test "tests/*.test.ts"`
  - `test:build` = `astro build && SHOW_DRAFTS=1 astro build --outDir dist-drafts && node --test "tests/build/*.test.ts"`

- [ ] **Step 1: STOP: ask the owner** "Install Node.js with Homebrew (`brew install node`)? Astro needs it to build the site. It adds Node and npm to your Mac." Wait for a yes.
- [ ] **Step 2: Install and verify.** Run `brew install node && node -v`. Expected: `v24` or higher.
- [ ] **Step 3: Initialise the repository.** In `/Users/jakob/Documents/homepage`, run `git init -b main`. Write `.gitignore` with these entries: `node_modules/`, `dist/`, `dist-drafts/`, `.astro/`, `.DS_Store`, `.superpowers/`. Commit the existing `docs/` and `.gitignore`: `git add -- .gitignore docs && git commit -m "Add homepage design and plan"`.
- [ ] **Step 4: Write `package.json`** with `"type": "module"`, `"private": true`, `"engines": { "node": ">=24" }` and the scripts above. Don't add dependencies by hand.
- [ ] **Step 5: STOP: ask the owner** "Install Astro and its MDX add-on (`npm install astro @astrojs/mdx`)? This is the site framework we chose. It pulls in a few hundred small packages that Astro itself uses." Wait for a yes.
- [ ] **Step 6: Install.** Run `npm install astro @astrojs/mdx`.
- [ ] **Step 7: Configure.**
  - `astro.config.ts`: `output: 'static'`, `integrations: [mdx()]`, `trailingSlash: 'ignore'`. (`site` is added in Task 3.)
  - `tsconfig.json`: extends `astro/tsconfigs/strict`, and sets `"allowImportingTsExtensions": true` and `"erasableSyntaxOnly": true`.
  - `src/pages/index.astro`: a stub page rendering `<h1>ok</h1>`.
- [ ] **Step 8: Write `tests/smoke.test.ts`** asserting `assert.ok(Number(process.versions.node.split('.')[0]) >= 24)`.
- [ ] **Step 9: Verify.** Run `npm test`. Expected: 1 pass. Then run `npm run build:site`. Expected: exits 0, and `dist/index.html` contains `ok`.
- [ ] **Step 10: Commit.** `git add -A && git commit -m "Set up empty Astro project"`

---

### Task 2: Project helpers (labels, sorting, drafts, dates, demo lookup)

**Files:**
- Create: `src/lib/projects.ts`, `tests/projects.test.ts`

**Interfaces:**
- Produces (all exported from `src/lib/projects.ts`):
  - `type ProjectType = 'ml' | 'game' | 'writeup'`
  - `const PROJECT_TYPES: readonly ProjectType[] = ['ml', 'game', 'writeup']`
  - `const TYPE_LABELS: Record<ProjectType, string>` = `{ ml: 'ML', game: 'Game', writeup: 'Write-up' }`
  - `const FILTER_LABELS: Record<ProjectType, string>` = `{ ml: 'ML', game: 'Games', writeup: 'Write-ups' }`
  - `typeLabel(types: ProjectType[], hasDemo: boolean): string`
  - `primaryType(types: ProjectType[]): ProjectType`: returns the first entry
  - `visible<T extends { draft: boolean }>(items: T[], includeDrafts: boolean): T[]`
  - `newestFirst<T extends { date: Date }>(items: T[]): T[]`: returns a new array and leaves the input untouched
  - `typesPresent(items: { types: ProjectType[] }[]): ProjectType[]`: returns types in `PROJECT_TYPES` order
  - `formatMonth(date: Date): string`: like `"Mar 2027"`, using `Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' })`
  - `resolveDemo(available: string[], projectId: string, demo: string): string`: returns `/src/content/projects/${projectId}/${demo}` if that is in `available`. Otherwise it throws `Error` with the message `Project "${projectId}" sets demo: "${demo}" but src/content/projects/${projectId}/${demo} does not exist`.
  - `includeDrafts(): boolean`: returns `import.meta.env?.DEV === true || process.env.SHOW_DRAFTS === '1'`. Guard `import.meta.env` being undefined under plain Node.

- [ ] **Step 1: Write the failing tests** in `tests/projects.test.ts`:
  - `typeLabel(['game','ml'], false) === 'Game · ML'`
  - `typeLabel(['ml'], true) === 'ML · live demo'`
  - `typeLabel(['writeup'], false) === 'Write-up'`
  - `primaryType(['game','ml']) === 'game'`
  - `visible` with items `[{draft:true},{draft:false}]` returns length 1 when `includeDrafts` is false and length 2 when it's true
  - `newestFirst` orders `2026-01-01, 2027-03-01, 2026-12-01` as `2027-03-01, 2026-12-01, 2026-01-01`, and the input array is unchanged
  - `typesPresent([{types:['writeup']},{types:['game','ml']}])` deep-equals `['ml','game','writeup']`, and `typesPresent([])` deep-equals `[]`
  - `formatMonth(new Date('2027-03-01')) === 'Mar 2027'` (this is Review Focus 4: the date-only string parses as UTC midnight)
  - `resolveDemo(['/src/content/projects/a/Demo.astro'], 'a', 'Demo.astro') === '/src/content/projects/a/Demo.astro'`
  - `assert.throws(() => resolveDemo([], 'a', 'demo.astro'), /Project "a" sets demo: "demo.astro" but src\/content\/projects\/a\/demo.astro does not exist/)` (Review Focus 2)
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, because the module isn't found.
- [ ] **Step 3: Implement** `src/lib/projects.ts` per the Interfaces block.
- [ ] **Step 4: Run** `npm test`. Expected: all pass. Then run `TZ=America/Los_Angeles npm test`. Expected: all pass.
- [ ] **Step 5: Commit.** `git add src/lib/projects.ts tests/projects.test.ts && git commit -m "Add project list helpers"`

---

### Task 3: Site settings and the placeholder guard

**Files:**
- Create: `src/site.config.ts`, `src/lib/placeholders.ts`, `scripts/check-site.ts`, `tests/placeholders.test.ts`
- Modify: `astro.config.ts`

**Interfaces:**
- Produces:
  - `src/site.config.ts` exports `const SITE` with these string fields: `name`, `headline`, `intro`, `bio`, `url`, `githubUrl`, `linkedinUrl`, `email`, `description`, plus `cvPath: '/cv.pdf'`. Every personal value ships as a string starting with `TODO:` (for example `name: 'TODO: Your Name'`).
  - `src/lib/placeholders.ts` exports `findPlaceholders(settings: Record<string, string>): string[]`, which returns the keys whose value starts with `TODO` (case-sensitive), in key order.
  - `scripts/check-site.ts` prints one line per problem to stderr and exits 1 if there are any problems. Problems are each placeholder key (`Fill in "<key>" in src/site.config.ts`) and a missing `public/cv.pdf` (`Add your CV as public/cv.pdf`). Otherwise it exits 0 silently.

- [ ] **Step 1: Write the failing tests** in `tests/placeholders.test.ts`:
  - `findPlaceholders({ name: 'TODO: Your Name', url: 'https://x.dev' })` deep-equals `['name']`
  - `findPlaceholders({ name: 'Ada' })` deep-equals `[]`
  - `findPlaceholders({ intro: 'I wrote TODO lists' })` deep-equals `[]` (only a leading `TODO` counts)
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, because the module isn't found.
- [ ] **Step 3: Implement** `findPlaceholders`, `SITE` and `scripts/check-site.ts`. In `astro.config.ts`, import `SITE` and set `site: SITE.url.startsWith('http') ? SITE.url : undefined`.
- [ ] **Step 4: Run** `npm test`. Expected: all pass.
- [ ] **Step 5: Verify the guard.** Run `npm run build; echo "exit=$?"`. Expected: a list of every `Fill in "…"` line plus `Add your CV as public/cv.pdf`, then `exit=1`. Then run `npm run build:site`. Expected: exit 0, because local builds aren't guarded.
- [ ] **Step 6: Commit.** `git add src/site.config.ts src/lib/placeholders.ts scripts/check-site.ts tests/placeholders.test.ts astro.config.ts && git commit -m "Add site settings and placeholder guard"`

---

### Task 4: Content schema, base layout and homepage

**Files:**
- Create: `src/lib/schema.ts`, `src/content.config.ts`, `src/styles/global.css`, `src/layouts/BaseLayout.astro`, `src/components/TopBar.astro`, `src/components/TypeLabel.astro`, `src/components/ProjectList.astro`, `src/content/projects/example-writeup/index.mdx`, `tests/schema.test.ts`, `tests/build/home.test.ts`, `tests/build/html.ts`
- Modify: `src/pages/index.astro` (replace the stub)

**Interfaces:**
- Consumes: Task 2 helpers, `SITE` from Task 3.
- Produces:
  - `src/lib/schema.ts` exports `projectSchema`, built with `z` from `astro/zod`. Fields:
    - required: `title`, `summary`, `problem`, `stack`, `result` (each `z.string().min(1)`), `date` (`z.coerce.date()`), `types` (`z.array(z.enum(['ml','game','writeup'])).min(1)`)
    - optional: `repo` (`z.string().url()`), `tags` (`z.array(z.string()).default([])`), `demo` (`z.string()`), `draft` (`z.boolean().default(false)`)
  - `src/content.config.ts` defines the `projects` collection with `glob({ pattern: '*/index.{md,mdx}', base: './src/content/projects', generateId: ({ entry }) => entry.split('/')[0] })` and `schema: projectSchema`. The entry id is the folder name.
  - `BaseLayout.astro` props: `{ title: string; description?: string }`. It renders `<head>` with the title (`${title} · ${SITE.name}`), the meta description, Open Graph title, description and type, a canonical URL when `Astro.site` is set, and the global CSS. The `<body>` contains `<TopBar />` and `<main><slot/></main>`.
  - `TopBar.astro`: the name links to `/`. Links in order: `Projects` → `/#projects`, `About` → `/about/`, `CV (PDF)` → `SITE.cvPath` with `class="cv"`, `GitHub` → `SITE.githubUrl`, `LinkedIn` → `SITE.linkedinUrl`.
  - `TypeLabel.astro` props: `{ types: ProjectType[]; hasDemo: boolean }`. It renders `<span class="kind kind-${primaryType(types)}">${typeLabel(types, hasDemo)}</span>`.
  - `ProjectList.astro` props: `{ projects: { id: string; data: z.infer<typeof projectSchema> }[] }`, already filtered and sorted.
    - With zero projects, it renders `<p class="empty">First projects coming soon.</p>`.
    - Otherwise it renders `<ul id="projects">`, where each row is `<li class="row" data-types="ml game">` containing `<span class="date">`, an `<h2>` linking to `/projects/${id}/`, the summary `<p>`, and a `TypeLabel`.
    - When `typesPresent(projects).length >= 2`, it renders `<div class="filters" role="group" aria-label="Filter projects">` with `<button type="button" data-filter="all" aria-pressed="true">All</button>`, plus one button per present type using `FILTER_LABELS`.
    - A small inline `<script>` toggles `hidden` on rows and `aria-pressed` on buttons. Rows never carry `hidden` in the HTML.

- [ ] **Step 1: Write the failing schema tests** in `tests/schema.test.ts`. Take a valid header object (title, summary, date `'2026-12-01'`, `types: ['writeup']`, problem, stack, result) and assert:
  - `projectSchema.safeParse(valid).success === true`, with `draft` defaulting to `false` and `tags` defaulting to `[]`
  - removing `summary` fails, and the error path includes `'summary'`
  - `types: []` fails
  - `types: ['rl']` fails
  - `repo: 'not a url'` fails
- [ ] **Step 2: Run** `npm test`. Expected: FAIL, because the module isn't found.
- [ ] **Step 3: Implement** `src/lib/schema.ts`. Run `npm test`. Expected: pass.
- [ ] **Step 4: Write the example write-up** `src/content/projects/example-writeup/index.mdx` with this header: `title: "Example: a write-up without a demo"`, `summary: "Shows the project page layout when there is nothing to run."`, `date: 2026-12-01`, `types: [writeup]`, problem, stack and result filled in, `draft: true`. The body has a short "What I built / What I learned" section that also tells the owner how to copy this folder.
- [ ] **Step 5: Write the failing build tests.**
  - `tests/build/html.ts` exports `readPage(outDir: 'dist' | 'dist-drafts', route: string): string`, which reads `<outDir>/<route>/index.html`, where route `''` means the homepage.
  - `tests/build/home.test.ts` asserts:
    - `dist` homepage contains `First projects coming soon.` and doesn't contain `Example: a write-up` (Review Focus 5)
    - `dist-drafts` homepage contains `Example: a write-up without a demo`, a link `/projects/example-writeup/`, the date `Dec 2026`, and no `class="row"[^>]*hidden` (Review Focus 3)
    - `dist-drafts` homepage has no `data-filter` buttons, because only one type is present (Review Focus 3)
    - both homepages contain `href="/cv.pdf"` and `class="cv"`
- [ ] **Step 6: Run** `npm run test:build`. Expected: FAIL, because the homepage is still the stub.
- [ ] **Step 7: Implement** `global.css`, `BaseLayout`, `TopBar`, `TypeLabel`, `ProjectList` and `index.astro`. The homepage gets the projects with `getCollection('projects')`, then applies `visible(…, includeDrafts())` and `newestFirst`, and renders the hero (`SITE.headline` as `<h1>`, `SITE.intro`) followed by `ProjectList`.
  - Match the mockup's homepage: max content width about 860 px, row grid `90px 1fr 130px`, a `--border` divider above each row, and the type label right-aligned.
  - Below 640 px, rows stack (date above title, label below summary) and the top-bar links wrap.
- [ ] **Step 8: Run** `npm run test:build`. Expected: all pass. Run `npm test`. Expected: all pass.
- [ ] **Step 9: Commit.** `git add -A && git commit -m "Add content schema, layout and homepage"`

---

### Task 5: Project page, About page and 404

**Files:**
- Create: `src/pages/projects/[id].astro`, `src/components/FactBoxes.astro`, `src/pages/about.astro`, `src/pages/404.astro`, `tests/build/pages.test.ts`

**Interfaces:**
- Consumes: Task 2 `resolveDemo`, `visible`, `includeDrafts` and `formatMonth`; Task 4 `BaseLayout` and `TypeLabel`.
- Produces:
  - `FactBoxes.astro` props: `{ problem: string; stack: string; result: string }`. It renders three boxes labelled `Problem`, `Stack`, `Result`.
  - The project page renders, in order:
    - `<a href="/">← All projects</a>`
    - an `<h1>` with the title
    - a meta line with `formatMonth(date)`, `TypeLabel` and, if `repo` is set, `Source on GitHub ↗` linking to it
    - `FactBoxes`
    - `<section class="demo">` holding the demo component, only when `demo` is set
    - the rendered MDX body
  - Demo lookup: `const demos = import.meta.glob('/src/content/projects/*/*.astro')`, then `const key = resolveDemo(Object.keys(demos), entry.id, entry.data.demo)` and `const Demo = (await demos[key]()).default`.
  - `getStaticPaths` uses the same `visible(…, includeDrafts())`, so drafts get no page in production.

- [ ] **Step 1: Write the failing tests** in `tests/build/pages.test.ts`:
  - `dist-drafts/projects/example-writeup/index.html` contains `← All projects`, `Problem`, `Stack`, `Result`, the label `Write-up`, and no `class="demo"`
  - `dist/projects/example-writeup/index.html` does not exist (Review Focus 5)
  - `dist/about/index.html` contains `SITE.bio` and `href="/cv.pdf"`
  - `dist/404.html` exists and contains a link to `/`
- [ ] **Step 2: Run** `npm run test:build`. Expected: FAIL.
- [ ] **Step 3: Implement** the project page, `FactBoxes`, About (a bio paragraph, email link, GitHub, LinkedIn, CV) and 404 (`Page not found` plus `← Back to projects`).
  - Fact boxes follow the mockup: a 3-column grid with 1 px `--border` gaps, uppercase `--faint` labels and `--heading` values. They stack into one column below 640 px.
  - The demo area has a `--surface` background, a `--border-strong` border and 8 px radius.
  - Write-up body text is capped at about 680 px wide.
- [ ] **Step 4: Run** `npm run test:build`. Expected: all pass.
- [ ] **Step 5: Commit.** `git add -A && git commit -m "Add project, about and 404 pages"`

---

### Task 6: Example module: Snake game

**Files:**
- Create: `src/content/projects/example-snake/index.mdx`, `src/content/projects/example-snake/snake.ts`, `src/content/projects/example-snake/Demo.astro`, `tests/snake.test.ts`, `tests/build/demo-isolation.test.ts`

**Interfaces:**
- Produces (from `snake.ts`):
  - `type Dir = 'up' | 'down' | 'left' | 'right'`
  - `type Point = { x: number; y: number }`
  - `type Game = { size: number; snake: Point[]; dir: Dir; food: Point; alive: boolean; score: number }`, where `snake[0]` is the head
  - `createGame(size: number, rng: () => number): Game`: a snake of length 3 in the middle, heading right, with food not on the snake
  - `turn(game: Game, dir: Dir): Game`: ignores a direct reversal
  - `step(game: Game, rng: () => number): Game`: moves the head one cell. On food, it grows by 1, adds 1 to `score`, and places new food on a free cell chosen with `rng`. Hitting a wall or itself sets `alive = false`. A dead game is returned unchanged.

- [ ] **Step 1: Write the failing tests** in `tests/snake.test.ts`, using a fixed `rng = () => 0`:
  - after `step`, the head x increases by 1 and the length stays 3
  - with food placed directly ahead, `step` gives length 4 and `score` 1
  - new food never lands on the snake (fill a 3×3 board with all but one free cell and assert food lands on that cell)
  - `turn(game heading right, 'left').dir === 'right'`
  - moving into a wall sets `alive === false`
  - a self-collision sets `alive === false`
  - `step` on a dead game returns a deep-equal game
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement** `snake.ts`.
- [ ] **Step 4: Run** `npm test`. Expected: pass.
- [ ] **Step 5: Write the example module.**
  - `index.mdx` header: `title: "Example: Snake in plain canvas"`, `summary: "A tiny browser game with no libraries, to copy for new games."`, `date: 2026-12-02`, `types: [game]`, `demo: Demo.astro`, `draft: true`, plus problem, stack and result.
  - `Demo.astro` renders `<canvas id="snake-canvas">` (a 20×20 board scaled to fit the demo area), a score line, a `Start` / `Play again` button, and four on-screen arrow buttons below 640 px. Its `<script>` imports `snake.ts` and handles arrow keys and WASD, swipes, and a 120 ms tick. Arrow keys must not scroll the page while the game has focus.
- [ ] **Step 6: Write the failing isolation test** in `tests/build/demo-isolation.test.ts` (Review Focus 5):
  - `dist-drafts/projects/example-snake/index.html` contains `snake-canvas` and `Game · live demo`
  - `dist-drafts` homepage does not contain `snake-canvas`
  - the set of `<script … src="…">` values on the homepage shares no entry with those on the snake page that are missing from the write-up page
  - the `dist-drafts` homepage now shows filter buttons `All`, `Games`, `Write-ups`
- [ ] **Step 7: Run** `npm run test:build`. Expected: all pass.
- [ ] **Step 8: Check in a browser.** Run `npm run dev`, open `/projects/example-snake/` and play one round with the keyboard. Then use browser dev tools at 360 px wide and play with the on-screen buttons. Expected: no horizontal scroll, and the page doesn't scroll while playing.
- [ ] **Step 9: Commit.** `git add -A && git commit -m "Add example Snake module"`

---

### Task 7: Example module: in-browser ML demo

**Files:**
- Create: `src/content/projects/example-ml-demo/index.mdx`, `.../mlp.ts`, `.../data.ts`, `.../model.json`, `.../Demo.astro`, `scripts/train-example-model.ts`, `tests/mlp.test.ts`

**Interfaces:**
- Produces:
  - `mlp.ts`:
    - `type Layer = { weights: number[][]; biases: number[] }`, where `weights[out][in]`
    - `type Model = { layers: Layer[] }`
    - `predict(model: Model, input: number[]): number[]`: ReLU on hidden layers, softmax on the last layer
  - `data.ts`:
    - `mulberry32(seed: number): () => number`
    - `makeSpirals(nPerClass: number, seed: number): { x: [number, number]; y: 0 | 1 }[]`: two interleaved spirals in [-1, 1]²
  - `scripts/train-example-model.ts`: trains a 2-16-16-2 network with plain SGD and cross-entropy on `makeSpirals(200, 1)`, using its own backprop in this script and no packages. It writes weights to `model.json` rounded to 4 decimals and prints the final training accuracy.

- [ ] **Step 1: Write the failing tests** in `tests/mlp.test.ts`:
  - for a one-layer model with `weights [[1,0],[0,1]]` and `biases [0,0]`, `predict(model, [2, 0])` ≈ `[0.8808, 0.1192]` (to 1e-4)
  - outputs sum to 1 (to 1e-9) for a random 2-16-16-2 model and input
  - `makeSpirals(50, 1)` has length 100, all coordinates are in [-1, 1], and it is deterministic (two calls deep-equal)
  - the shipped `model.json` reaches accuracy ≥ 0.9 on `makeSpirals(200, 2)`
  - the shipped `model.json` is under 100 KB
- [ ] **Step 2: Run** `npm test`. Expected: FAIL.
- [ ] **Step 3: Implement** `mlp.ts` and `data.ts`, then `scripts/train-example-model.ts`. Run `node scripts/train-example-model.ts`. Expected: prints training accuracy ≥ 0.95 and writes `model.json`. If it's lower, tune the learning rate or epochs in the script, not the test threshold.
- [ ] **Step 4: Run** `npm test`. Expected: all pass.
- [ ] **Step 5: Write the example module.**
  - `index.mdx` header: `title: "Example: a neural network running in your browser"`, `summary: "A tiny classifier loaded from a file and run client-side, to copy for ML demos."`, `date: 2026-12-03`, `types: [ml]`, `demo: Demo.astro`, `draft: true`, plus problem, stack and result.
  - The body explains how the model was trained (`node scripts/train-example-model.ts`). It notes that real projects will likely use an in-browser ML runtime, and that adding one needs the owner's approval like any dependency.
  - `Demo.astro` renders a canvas, plus a "Loading model…" line that changes to "Click anywhere to classify a point".
    - Its script fetches the model with `import modelUrl from './model.json?url'`, so the demo shows a real load step.
    - Once loaded, it shades the plane by predicted class at a coarse 60×60 grid, using `--ml` and `--writeup` at low opacity, and draws the training points.
    - A click adds a point and shows `Class A · 93%`.
    - If loading fails, it shows `Model failed to load.`
- [ ] **Step 6: Run** `npm run test:build`. Expected: all pass. With three types present, the homepage shows all four filter buttons.
- [ ] **Step 7: Check in a browser.** In `npm run dev`, open `/projects/example-ml-demo/` and click a few points. Then click each homepage filter. Expected: correct rows each time, and `All` restores all three.
- [ ] **Step 8: Commit.** `git add -A && git commit -m "Add example in-browser ML module"`

---

### Task 8: Owner docs, deploy guide and final check

**Files:**
- Create: `README.md`, `docs/DEPLOY.md`, `public/favicon.svg`

**Interfaces:**
- Consumes: everything above.

- [ ] **Step 1: Write `README.md`** for the owner:
  - how to run the site (`npm run dev`, `npm test`, `npm run test:build`)
  - **adding a project:** copy an example folder, rename it (the folder name becomes the URL), edit the header, delete `draft: true` to publish
  - the header field reference, taken from `projectSchema`
  - where personal details live (`src/site.config.ts`, `public/cv.pdf`)
  - the rule that new packages need a deliberate decision
- [ ] **Step 2: Write `docs/DEPLOY.md`** as numbered click-through steps:
  1. Fill in `src/site.config.ts`, add `public/cv.pdf`, and run `npm run build` until it passes.
  2. Create an empty GitHub repository, then `git remote add origin …` and `git push -u origin main`.
  3. In the Cloudflare dashboard, go to Workers & Pages → Create → Pages → Connect to Git and pick the repo. Set the framework preset to Astro, build command `npm run build`, output directory `dist`, and environment variable `NODE_VERSION` = the local `node -v` major.
  4. Deploy, then check the `*.pages.dev` URL.
  5. Under Custom domains, add the root domain or a subdomain.
  6. Put the link on the CV only once at least one real project is published.
  - Fallback section: deploying without GitHub using `npx wrangler pages deploy dist`. Note that `wrangler` is a new dependency to approve first.
- [ ] **Step 3: Add `public/favicon.svg`.** A simple monogram in `--heading` on `--bg`, linked from `BaseLayout`.
- [ ] **Step 4: Run the full verification.** Run `npm test && npm run test:build`. Expected: all pass. Run `npm run build; echo "exit=$?"`. Expected: `exit=1`, listing the placeholders, which proves placeholder text can't deploy.
- [ ] **Step 5: Check the phone layout.** In `npm run dev`, use dev tools at 360 px on `/`, `/about/` and each example page, and add a temporary 200-character title to one example. Expected: nothing scrolls sideways and long titles wrap. Revert the temporary title.
- [ ] **Step 6: Commit.** `git add -A && git commit -m "Add owner docs and deploy guide"`

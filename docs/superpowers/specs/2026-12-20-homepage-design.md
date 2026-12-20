# Personal homepage: design

Date: 2026-12-20
Status: approved 2026-12-20

## Intent

A personal homepage that collects the owner's projects: machine-learning work and small browser games. Its main job is to go on a CV and be sent to recruiters. Friends visiting to play the games is a secondary use.

There are no projects yet. This work builds the **skeleton**: a site that looks finished on day one and makes adding a new project as simple as adding one folder.

## Audience and what success looks like

- **Recruiters (primary).** Someone who clicks the link from a CV should know who the owner is and what they've built within a minute, and should be able to reach the CV PDF from any page.
- **Friends (secondary).** They can find a game and start playing in a click or two.
- **The owner, over time.** Adding a project means creating one folder with a write-up and optional demo code. They never edit the homepage, the navigation or any list by hand.

## Goals

- A homepage that lists projects as a dated list and can be filtered by type (All / ML / Games / Write-ups).
- A project page layout that is the same for every project: title, date, type, source link, three key-fact boxes (Problem / Stack / Result), an optional live demo, then the write-up.
- An About page and a CV PDF link that appear on every page.
- Each project is a self-contained module that the site discovers automatically.
- Three example modules that show the pattern working: a write-up only, a small browser game, and a small ML demo that runs in the browser.
- Free hosting that is very reliable, deployed automatically whenever changes are pushed.

## Non-goals

- Running anything on a server: no backend, database, logins, comments or shared leaderboards.
- Large models served live. A project that needs one links to or embeds a demo hosted elsewhere (for example Hugging Face Spaces).
- A blog, a CMS or an admin interface.
- Analytics. These can be added later.

## Anti-goals (would count as failure even if it technically works)

- A recruiter clicks the link and gets a slow, broken or half-empty page.
- Adding a project means touching code outside that project's folder.
- Decoration gets in the way of reading. Clear information comes first.
- One heavy demo slows down the homepage or other project pages.

## Constraints

- **Static hosting only.** Everything runs in the visitor's browser.
- Cloudflare Pages allows at most 25 MiB per file, and visitors download every model. In practice an in-browser model should stay in the tens of MB at most, with larger weights split into chunks.
- Node.js is not installed on the owner's Mac yet. Homebrew is installed, so setup includes `brew install node`.
- **No dependency is added or installed without the owner's explicit yes.** That covers system tools (Node via Homebrew), the Astro project setup, and every npm package added later (for example an ML runtime for the demo). The plan stops before each install, says what it adds and why, and waits for approval. Keep the dependency list small: prefer plain JavaScript and built-in browser features where they're enough.
- It must work on phones as well as laptops, because recruiters often open links on their phone.

## Approaches considered

1. **Astro (static site generator). Chosen.** Projects are folders in a content collection. Each holds a Markdown/MDX write-up with a typed header (frontmatter) and any demo code. Astro generates the homepage list, filters and project pages at build time. Interactive demos are components ("islands") embedded in the write-up, so only those parts load JavaScript. It handles both write-ups and interactive modules well with little custom code. The owner has to learn Astro's (light) conventions.
2. **Plain HTML/JS plus a Python build script.** Almost nothing to learn, but the owner would hand-build layouts, Markdown rendering, images and tag pages, and the polish would depend on how much of that they write.
3. **React single-page app (Vite).** Good for app-heavy projects, but write-ups take more work, search and link previews are weaker, and the first load is heavier. That's the wrong way round for a site recruiters mainly read.

Hugo and Jekyll were dropped because embedding interactive demos in them is awkward.

The owner chose static hosting over a rented server or home hardware. Static hosting is free, rarely goes down, and is enough for browser games and small in-browser models.

## Decided design

### Look (approved via mockup)

The approved reference mockup is `docs/superpowers/specs/2026-12-20-homepage-mockup.html`.

- **Dark background** in the style of GitHub's dark theme: near-black page (`#0d1117`), light grey body text, white headings, and subtle dividers between rows.
- **The editorial list layout from mockup A**, not cards: each row shows the date | title + one-line summary | type label.
- **Colour has one job: showing the project type.** Blue = ML, green = game, purple = write-up. Everything else stays grey or white. The CV link is the only accent-coloured link in the top bar.
- Sans-serif type throughout. Readability comes first.

### Pages

- **Homepage:** a top bar (name | Projects, About, CV (PDF), GitHub, LinkedIn), a one-sentence headline and a short intro, type filters, then the project list with the newest first.
- **Project page:** the top bar, "← All projects", the title, a meta line (date, type, source link), three fact boxes (Problem / Stack / Result), the demo area if the project has one, then the write-up.
- **About page:** a short bio and contact links, plus the CV link.

### A project module

One folder per project, for example `src/content/projects/<slug>/`, containing:

- `index.mdx`: the write-up, with a header holding at least: `title`, `summary` (one line, shown on the homepage), `date`, `types` (a list of one or more of `ml` | `game` | `writeup`), `problem`, `stack`, `result` (the three fact boxes), and optionally `repo` (source link), `tags`, `demo` (names the demo component file in the folder; its presence also adds the "live demo" label), and `draft` (true hides it from the live site).
- Any demo code or assets next to it. The project page layout renders the demo in its fixed place (between the fact boxes and the write-up), so every project page stays consistent.
- A project with several types shows under each matching filter. The type label lists them all, for example "Game · ML", in the colour of the first type.

The header is validated when the site builds, so a missing field fails the build instead of producing a broken page.

### Example modules shipped with the skeleton

All three are marked `draft: true`. They show when the site runs on the owner's computer (`npm run dev`) as working references, but never on the live site. The owner deletes them or copies them as a starting point.

1. **Write-up only:** shows the layout with no demo.
2. **Small browser game:** a simple game made with plain canvas and JavaScript.
3. **Small ML demo running in the browser:** a tiny real model (no more than a few MB) that shows how to load and run inference client-side.

### Empty state

While there are no published projects, the homepage keeps its header and intro and shows a short, tidy line in place of the list (for example "First projects coming soon"), styled to match. The owner only puts the link on their CV once at least one real project is live.

### Deployment

- **Cloudflare Pages**, served on the owner's existing domain, which is already managed in Cloudflare.
- The code lives in a Git repository on GitHub. Cloudflare Pages' Git integration builds (`npm run build`, output `dist/`) and deploys on every push to `main`, and gives a preview URL for other branches.
- Because the site sits at the root of its own domain, no base-path setting is needed.
- Steps that need the owner's Cloudflare or GitHub login (connecting the repo, attaching the domain) are written out step by step for the owner to click through. Claude doesn't do them.

## Calls made by Claude (correct if wrong)

- Repository hosted on GitHub and connected through Cloudflare's Git integration. If the owner has no GitHub account, Cloudflare's direct upload (`wrangler pages deploy`) is the fallback.
- Root domain or a subdomain: the owner picks when attaching it. Either works without code changes.
- Dark theme only, with no light-mode toggle.
- A draft flag so unfinished projects can live in the repo without showing.
- An About page in addition to the homepage.
- A project can have more than one type. The "live demo" label comes from the `demo` field, and the demo is placed by the page layout rather than inside the write-up.
- Personal details (name, headline, intro, bio, CV PDF, GitHub/LinkedIn URLs) live in one site config file. The skeleton ships with placeholders, and a check at build time fails the deploy while any placeholder remains, so placeholder text can never go live.

## Left to the builder

- Exact typography scale, spacing and phone layout, as long as they stay close to the mockup.
- Which framework, if any, demo components use (plain JS is preferred where it's enough).
- The choice of game and ML model for the examples, within the size limits above.
- Basic SEO and link-preview metadata (title, description, Open Graph image).

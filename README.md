# Homepage

My portfolio site: ML projects and small browser games. Built with [Astro](https://astro.build),
deployed as static files to Cloudflare (a Worker with static assets). Live at https://huuse.dev.

## Running it

| Command | What it does |
|---|---|
| `pnpm dev` | Runs the site at http://localhost:4321, **drafts included** |
| `pnpm test` | Unit tests (helpers, schema, example game and model) |
| `pnpm run test:build` | Builds the site twice (live and with drafts) and checks the HTML |
| `pnpm run build` | The production build Cloudflare runs. Fails while `src/site.config.ts` has `TODO` values or the CV PDF is missing |

## Adding a project

1. Copy one of the example folders in `src/content/projects/`:
   - `example-writeup`: text only
   - `example-snake`: a game
   - `example-ml-demo`: an ML model running in the browser
2. Rename the folder. The name becomes the URL: `my-project/` → `/projects/my-project/`.
3. Edit the header at the top of `index.mdx` (fields below) and write the text.
4. Delete `draft: true` when it should appear on the live site.

Nothing else needs editing: the homepage, filters and project page pick it up on their own.

### Header fields

| Field | Required | Meaning |
|---|---|---|
| `title` | yes | Project name |
| `summary` | yes | One line, shown on the homepage |
| `date` | yes | `2027-03-01`. The list is sorted newest first and shows the month |
| `types` | yes | One or more of `ml`, `game`, `writeup`, e.g. `[game, ml]`. The first sets the label colour |
| `problem`, `stack`, `result` | yes | The three fact boxes at the top of the project page |
| `repo` | no | Link to the source code |
| `tags` | no | A list of words, e.g. `[pytorch, cnn]` |
| `demo` | no | File name of the demo component in the folder, e.g. `Demo.astro`. Adds "live demo" to the label |
| `draft` | no | `true` hides it from the live site (it still shows in `pnpm dev`) |

A missing or wrong field stops the build with a message naming it.

### Demos

A demo is an `.astro` component in the project folder. The project page places it between the
fact boxes and the write-up, and its code only loads on that page. Keep model files small:
visitors download them, and Cloudflare allows at most 25 MiB per file.

## Personal details

Everything about you lives in `src/site.config.ts` (name, headline, intro, bio, links, email,
site URL).

The CV is built in a separate project. Copy the public web version (no phone number, postcode
or reference contact details) to `public/Jakob-Huuse-CV.pdf`. The file name is set by `cvPath`
in `src/site.config.ts`, and `pnpm run build` fails if the file is missing.

The link-preview image is `public/og.png` (1200×630). To change it, edit `scripts/og-image.typ`
and run `typst compile --ppi 72 scripts/og-image.typ public/og.png`.

## Tests, build and deploy (GitHub Actions)

`.github/workflows/ci.yml` runs three jobs:

| Job | Runs on | Does |
|---|---|---|
| **tests** | pull requests, pushes to `main`, Mondays | `pnpm test` and `pnpm run test:build` |
| **build** | pull requests, pushes to `main`, Mondays | `pnpm run build` (the production build) |
| **deploy** | pushes to `main`, after **tests** and **build** pass | uploads `dist/` to Cloudflare with `wrangler deploy` |

`main` is protected: changes go in through a pull request, which can only merge once **tests**
and **build** pass. Merging deploys the site. GitHub emails you when any job fails, including the
Monday run (Settings → Notifications → Actions). To add a project:

```sh
git switch -c my-project
# ...write it, commit...
git push -u origin my-project
```

Then open a pull request on GitHub, wait for the green checks, and merge. You can also redeploy
by hand: Actions → CI → Run workflow on `main`.

## Deployment

The site is a Cloudflare Worker named `homepage` that serves static files. GitHub Actions deploys
it (the **deploy** job). Cloudflare's own Git builds are switched off, so nothing deploys twice.

- `wrangler.jsonc` tells Cloudflare to serve `dist/`, with `404.html` for unknown pages. Keep it,
  and keep its `name` equal to the Worker's name in the dashboard.
- The deploy job needs two repository secrets (Settings → Secrets and variables → Actions):
  `CLOUDFLARE_API_TOKEN` (a Cloudflare API token from the "Edit Cloudflare Workers" template) and
  `CLOUDFLARE_ACCOUNT_ID`. If the token expires or is revoked, the deploy job fails and you get an
  email; the live site keeps the last good version.
- `wrangler` runs on GitHub's machine through `npx`; it isn't a dependency of this project.
- The domain is set by `routes` in `wrangler.jsonc`; each deploy attaches it and creates its DNS
  record. Keep it equal to `url` in `src/site.config.ts` (a test checks this).
- If the Worker is ever deleted, run the workflow by hand: the deploy recreates it.

Publish at least one real project (no `draft: true`) before putting the link on the CV. Until
then the homepage shows "First projects coming soon."

## Dependencies

The site deliberately uses only `astro` and `@astrojs/mdx`, plus `@types/node` (dev only, editor
types for Node built-ins). Adding a package (an ML runtime,
a game engine) is a deliberate decision. Prefer plain browser features where they're enough.

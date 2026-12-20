# Homepage

My portfolio site: ML projects and small browser games. Built with [Astro](https://astro.build),
deployed as static files to Cloudflare (a Worker with static assets). See `docs/DEPLOY.md` to publish it.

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

## Dependencies

The site deliberately uses only `astro` and `@astrojs/mdx`, plus `@types/node` (dev only, editor
types for Node built-ins). Adding a package (an ML runtime,
a game engine) is a deliberate decision. Prefer plain browser features where they're enough.

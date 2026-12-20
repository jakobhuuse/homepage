# Publishing the site

These steps use your GitHub and Cloudflare accounts, so you do them yourself.

## 1. Fill in your details

1. Replace every `TODO` value in `src/site.config.ts`. Set `url` to the address the site will
   live at, e.g. `https://yourdomain.com` or `https://projects.yourdomain.com`.
2. Add your CV as `public/Jakob-Huuse-CV.pdf` (the name is set by `cvPath` in `src/site.config.ts`).
3. Run `pnpm run build`. Repeat until it passes. It lists anything still missing.

## 2. Put the code on GitHub

1. On GitHub, create a new **empty** repository (no README). Private is fine.
2. In this folder:
   ```sh
   git remote add origin git@github.com:<your-username>/<repo>.git
   git push -u origin main
   ```

## 3. Connect Cloudflare (Workers)

The site is served as a Cloudflare Worker with static assets. `wrangler.jsonc` in this repository
tells Cloudflare to serve the built `dist/` folder and to use `404.html` for unknown pages. Keep
its `name` equal to the Worker's name in the dashboard (`homepage`).

1. In the Cloudflare dashboard: **Workers & Pages → Create → Import a repository**, and pick
   the repository.
2. Settings:
   - Build command: `pnpm run build`
   - Deploy command: `npx wrangler deploy`
   - Root directory: leave empty
3. Deploy. When it finishes, open the `*.workers.dev` address and check the site.

From now on every push to `main` deploys automatically.

`wrangler` only runs on Cloudflare's build machine (through `npx`); it is not a dependency of
this project. If the deploy log says it is "Configuring project for Astro" or installing
packages, `wrangler.jsonc` is missing from the pushed code.

## 4. Attach your domain

1. In the Worker: **Settings → Domains & Routes → Add → Custom domain**.
2. Enter `huuse.dev` (or a subdomain). Because the domain is already on Cloudflare, it creates
   the DNS record for you.
3. Make sure `url` in `src/site.config.ts` matches, then push.

## 5. Before it goes on your CV

Publish at least one real project first (remove `draft: true` from it). Until then the live
homepage shows "First projects coming soon."

## Without GitHub (fallback)

Cloudflare can take a direct upload of the built files:

```sh
pnpm run build
pnpm dlx wrangler deploy
```

This uses the same `wrangler.jsonc`. `pnpm dlx` runs `wrangler` (Cloudflare's command-line tool)
without adding it to the project, but it downloads it to your Mac, so decide on it first.

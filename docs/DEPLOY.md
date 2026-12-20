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

## 3. Connect Cloudflare Pages

1. In the Cloudflare dashboard: **Workers & Pages → Create → Pages → Connect to Git**.
2. Pick the repository and use these settings:
   - Production branch: `main`
   - Framework preset: **Astro**
   - Build command: `pnpm run build`
   - Build output directory: `dist`
   - Environment variable: `NODE_VERSION` = your local Node major version (run `node -v`, e.g. `26`)
3. Click **Save and Deploy**. When it finishes, open the `*.pages.dev` address and check the site.

From now on every push to `main` deploys automatically, and other branches get preview URLs.

## 4. Attach your domain

1. In the Pages project: **Custom domains → Set up a custom domain**.
2. Enter the root domain or a subdomain (e.g. `projects.yourdomain.com`). Because the domain is
   already on Cloudflare, it creates the DNS record for you.
3. Make sure `url` in `src/site.config.ts` matches, then push.

## 5. Before it goes on your CV

Publish at least one real project first (remove `draft: true` from it). Until then the live
homepage shows "First projects coming soon."

## Without GitHub (fallback)

Cloudflare can take a direct upload of the built files:

```sh
pnpm run build
pnpm dlx wrangler pages deploy dist
```

`wrangler` is Cloudflare's command-line tool and is a new dependency, so decide on it first.

# FilmState

A cinema house for every screen: what is showing this week, the films arriving
next, and the ones you keep.

The app runs in two places from one codebase:

- **FilmState app** (Base44) — full house: accounts, server-side reviews, a
  watchlist stored per person.
- **filmstate.github.io** (static) — the public reading room: the whole
  catalogue, no account required, watchlist kept on the visitor's own device.

---

## Running it locally

```bash
npm install
npm run dev
```

The app talks to the `tmdb` backend function for all film data, so the Base44
sandbox (or a deployed app) has to be reachable; `TMDB_API_KEY` is held there as
a secret and never reaches the browser.

```bash
npm run build       # production build
npm run prerender   # writes one real page per route (needs dist/ and a TMDB key)
npm run lint
```

---

## The static build

`VITE_STATIC_MODE=true` is the only switch. It does four things:

| Where | What changes |
| --- | --- |
| `src/lib/staticMode.js` | The flag itself, read once at build time. |
| `src/App.jsx` | Sign-in, register and password routes redirect home; the watchlist stops asking for an account. |
| `src/components/AccountMenu.jsx` | The account control is not rendered. |
| `src/components/reviews/ReviewSection.jsx` | Reviews are hidden — they live on the app's own server. |

Watchlists in static mode are kept in `localStorage` (see
`src/lib/WatchlistContext.jsx`), so nothing a visitor saves leaves their device.

---

## Deploying to GitHub Pages

1. Push this repository to GitHub with `main` as the default branch — the
   workflow at `.github/workflows/deploy.yml` runs on every push to it.
2. **Settings → Secrets and variables → Actions → New repository secret**
   - `TMDB_API_KEY` — the same key the app uses. Every film page is written
     with its own title, synopsis and structured data from it.
3. **Settings → Pages → Source: GitHub Actions.**
4. Push to `main`. The workflow builds, prerenders, and publishes `dist/`.

The build reads `VITE_API_BASE` (set in the workflow) — the published Base44
app's origin, which is the only place film data can come from on a static host.
Change it there if the app is ever served from another address.

### What the build produces

- **One page per route.** `scripts/prerender.mjs` walks `public/sitemap.xml`
  and writes `dist/movie/the-dark-knight-2008/index.html` and its siblings,
  each with its own `<title>`, description, canonical, social tags, JSON-LD and
  a readable fallback inside `#root`. Deep links therefore answer **200**, not
  404, and are indexable without JavaScript. React replaces the fallback on
  mount.
- **`404.html` fallback.** A path outside the sitemap still boots the app (a
  film found in search, a new release), while every prerendered route keeps its
  own 200.
- **`sitemap.xml`** — 401 routes, homepage first, valid XML.
- **`robots.txt`** — allows crawling, points at the sitemap.
- **Brand assets** — `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`,
  `og-1200x630.jpg` (41 KB) and `manifest.json`, all served from the site
  itself, not a third-party CDN.

Prerendering is best-effort by design: a route that fails is still written with
its own canonical and a title from its slug, and the deploy continues.

---

## Structure

```
src/pages/          routes (Discovery, Browse, MovieDetail, TvDetail, …)
src/components/     shared furniture, grouped by area
src/lib/            data, links, theme, watchlist, page metadata
base44/functions/   tmdb proxy, AI helpers
scripts/prerender.mjs
.github/workflows/deploy.yml
public/             sitemap, robots, icons, share card, verification file
```

---

## Data

Film data, posters and stills courtesy of TMDB. FilmState is not endorsed or
certified by TMDB.

---

<div align="center">

## Ready to find something to watch?

### **[filmstate.github.io](https://filmstate.github.io/)**

*What is showing this week, what arrives next, and the films you keep. Free, and no account needed to browse.*

</div>

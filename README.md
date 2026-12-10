<div align="center">

# FilmState

### Stop scrolling. Start watching.

FilmState answers the only question that matters at 9pm: **what do I watch tonight?** New films in cinemas this week, the best movies streaming now, and the top rated films by genre, all on one calm page, with a watchlist that remembers everything for you.

<br>

[**▶ Open FilmState**](https://filmstate.github.io/)

[Live site](https://filmstate.github.io/) · [Features](#features) · [How it works](#how-it-works) · [FAQ](#faq)

<br>

![Live](https://img.shields.io/badge/live-filmstate.github.io-c9a227?style=for-the-badge&labelColor=0b0b0d)
![Pages](https://img.shields.io/badge/film%20pages-382-0b0b0d?style=for-the-badge&labelColor=c9a227)
![No signup](https://img.shields.io/badge/signup-not%20required-0b0b0d?style=for-the-badge&labelColor=1c1c22)
![Static](https://img.shields.io/badge/hosted-GitHub%20Pages-0b0b0d?style=for-the-badge&labelColor=1c1c22)

</div>

---

## What is FilmState?

A film discovery house, not another endless feed.

Open the site and you get three straight answers: what just landed in cinemas, what is worth streaming tonight, and what the best films in any genre actually are. Every film has a real page with its title, year, synopsis, cast and where to watch. Save what you like to your watchlist and it stays on your device.

No sign-up. No email wall. No "create an account to continue". No app to install.

> **Live:** [https://filmstate.github.io/](https://filmstate.github.io/)

---

## Features

- **Tonight, not a rabbit hole.** Curated shelves instead of an infinite algorithm feed: Now Showing, New Releases, Streaming Now, Trending, Top Rated, By Genre.
- **A real page for every film.** 382 pre-rendered pages, so a film link opens the film with its own title, synopsis and canonical URL, not a blank app shell.
- **Watchlist that stays yours.** Saved in your own browser. No account, no server copy, no newsletter.
- **Where to watch, without guessing.** Each film page points to the official providers.
- **Instant load.** Static build, split chunks, images straight from the poster CDN. No spinner, no hydration wall.
- **Works on every screen.** Phone, tablet, desktop. Add it to your home screen and it opens like an app.
- **Shareable links.** Send `/movie/the-dark-knight-2008/` to a friend and it opens that film, not the home page.
- **Built to be found.** Sitemap, robots, canonical URLs, Open Graph cards and schema.org markup on every film page.

---

## How it works

1. Open [filmstate.github.io](https://filmstate.github.io/).
2. Pick a lane: in cinemas this week, streaming now, or a genre.
3. Open a film, read the synopsis, jump to where it is streaming.
4. Hit save. Your watchlist is waiting next time you open the tab.

The catalogue is fetched once at build time, then every film route is written out as its own static page. Visitors get HTML first, the app hydrates on top, so the page reads instantly even on a slow connection.

---

## Built with

| Layer | Choice |
| --- | --- |
| Frontend | React + Vite, Tailwind CSS |
| Data | TMDB API, cached at build time |
| Prerender | Node script that writes 382 routes with their own metadata |
| Hosting | GitHub Pages via GitHub Actions |
| Accounts | None in static mode, watchlist lives on the device |

---

## Deploy your own copy

1. Fork the repo.
2. Settings → Pages → Source: **GitHub Actions**.
3. Settings → Secrets and variables → Actions → add `TMDB_API_KEY`.
4. Push to `main`. The workflow builds, prerenders and deploys.

---

## FAQ

**Is FilmState free?**
Yes. No paywall, no account, no premium tier.

**Do I need to sign up?**
No. Nothing asks for an email or a login.

**Where is my watchlist stored?**
In your own browser's local storage. It never leaves your device.

**Where does the film data come from?**
TMDB. Titles, synopses, posters and ratings are pulled at build time and cached.

**Why does each film have its own URL?**
So links are shareable and search engines can index the catalogue properly.

**Does it work on mobile?**
Yes. Open it in any mobile browser and add it to your home screen.

---

## Popular searches that lead here

`what to watch tonight` · `best movies to stream now` · `new movies in cinemas this week` · `top rated movies by genre` · `what should I watch` · `movie watchlist app` · `movie discovery site` · `best films to watch tonight` · `streaming picks this week`

---

## Data and attribution

This product uses the TMDB API but is not endorsed or certified by TMDB. Film data, posters and stills are courtesy of TMDB. All titles, artwork and trademarks belong to their respective owners.

FilmState is an independent project. It is not affiliated with any studio or streaming service. Where-to-watch links point to the official providers.

---

<div align="center">

### Tonight's film is one click away.

[**▶ filmstate.github.io**](https://filmstate.github.io/)

</div>

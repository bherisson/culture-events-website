# Culture Events Music & Production — website

Plain HTML/CSS/JS, no build step. Animations run on GSAP + ScrollTrigger (loaded from CDN).

## Run it locally

Open a terminal in this folder and run:

```
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser. (Opening `index.html` directly also mostly works, but a local server avoids browser restrictions on video/fetch.)

## What's already built

- Loading intro: 0% → 25% → 100%, then fades out.
- Hero: big text logo over a background video. On scroll, it shrinks and moves to the top-left nav slot, video fades out.
- `Events` section: 4 horizontal cards for ongoing/upcoming events.
- `Past Events` section: portfolio grid (replaces Volt's "Projects").
- `Artists` section: cards linking out to each artist's social media (replaces Volt's "Featured Rental Equipment").
- `Venue` section: spotlight for "Café du Vieux Conseil" with a main image + gallery.
- Footer with your contact info (5724 4549 / cultureeventsprod@gmail.com) already filled in.

Everything is placeholder content right now — swap it for real assets as below.

## Replacing placeholders

All placeholder images are plain grey boxes labelled with what goes there, generated so the layout is visible. Replace files directly (same filename) or update the `src` in `index.html`.

| What | File(s) to replace |
|---|---|
| Logo | `assets/logo/logo.png` |
| Hero background video | `assets/hero/hero-video.mp4` (+ `hero-poster.jpg` as a fallback frame) |
| Event cards (x4) | `assets/events/event-1.jpg` … `event-4.jpg`, and the text in `index.html` under `#events` |
| Past events / portfolio (x6) | `assets/portfolio/past-1.jpg` … `past-6.jpg` |
| Artists (x6) | `assets/artists/artist-1.jpg` … `artist-6.jpg`, and update each `href="https://instagram.com/..."` in `index.html` under `#artists` to the real profile link |
| Venue — Café du Vieux Conseil | `assets/venue/venue-main.jpg` + `venue-1.jpg`/`venue-2.jpg`/`venue-3.jpg`, and the description text in `index.html` under `#venue` |

To show the actual logo image instead of the big text on the landing page: in `css/style.css`, find `#hero-logo-img` and change `display:none;` to `display:block;`, then remove/hide `.hero-logo-text` if you don't want both.

Number of cards is hardcoded (4 events, 6 portfolio, 6 artists) — duplicate the `<article>`/`<a>` blocks in `index.html` if you need more, they'll flow into the grid automatically.

## Colors / fonts

- Accent color is set once in `css/style.css` → `:root { --accent: #d4a73c; }`. Change it to match your logo's palette.
- Fonts: Bebas Neue (headings) + Inter (body), loaded from Google Fonts in `index.html`. Swap the `<link>` and `--font-display`/`--font-body` if you want different ones.

## Deploying from VS Code / GitHub

1. Open this folder in VS Code.
2. `git init`, commit, push to a new GitHub repo.
3. Free hosting options that work with a static folder like this: GitHub Pages, Netlify (drag-and-drop or connect the repo), Vercel. All three deploy this as-is with zero config since there's no build step.

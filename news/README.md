# News Articles

Each article is a self-contained package inside its own folder under `news/<slug>/`: the text, the cover image, and any in-article photos all live together. Articles are sorted automatically by `date` (newest first), both on the homepage News preview (capped at 3) and on the full `/news` list page. Every list shows an article the same way: a row with the cover as a thumbnail, one meta line (category, date, place), the title and the excerpt. On `/news` the rows sit beside the year rail, like the publications.

The static build (`build-static.js`) discovers `news/` at build time and injects a `<script>` tag for each `news/<slug>/article.js` it finds, and the local preview server (`server.js`) does the same once at startup — restart `npm start` after adding a folder. Adding an article requires no edits to `data.js` or `index.html`.

## Add a new article

1. Create a new folder: `news/<slug>/`.
2. Drop the cover image as `news/<slug>/cover.jpg` (16:10 ratio works best: it is cropped to a 16:10 thumbnail in the news rows, and to a square on phones). Optionally drop in-article photos as `photo-01.jpg`, `photo-02.jpg`, … You commit only the source `.jpg`/`.png`; `npm run build` (which runs `optimize-images`) generates the `.webp`/`.avif` siblings the site serves, and Cloudflare does this automatically on deploy.
3. Create `news/<slug>/article.js` using the template below:

```js
/* ============================================================
   Title of the article
   ============================================================ */

defineArticle({
  slug: "my-article-slug",
  date: "2026-05-12",                        // YYYY-MM-DD, used for sorting
  // dateUpdated: "2026-06-01",              // optional: set (≥ date) when you materially edit a
  //                                         // PUBLISHED article — feeds dateModified, the sitemap
  //                                         // <lastmod> and the JSON Feed so engines re-crawl it
  location: "Athens",                        // optional, shown after the date
  title: "Title of the article",
  // seoTitle: "Shorter title",              // optional: wording for the <title> tag only (search
  //                                         // results, browser tab) — see the SEO checklist
  excerpt: "One- or two-sentence preview shown in the news row.",
  category: "Conferences",                   // the kind of piece: row label + /news filter
  cover: "news/my-article-slug/cover.jpg",   // optional: row thumbnail + article cover
  coverAlign: "top",                         // optional: crop the cover + thumbnail from the top instead of center
  photos: [                                  // optional: article photos — see "Photos" below
    // Inline, right after body paragraph index 1, with a caption; width/height
    // are the image's pixels so its space is reserved before it loads:
    { src: "news/my-article-slug/photo-01.jpg", after: 1, width: 4032, height: 3024, caption: "What the photo shows." },
    // No `after` → end-of-article gallery. `align: "top"` crops a gallery photo from the top:
    { src: "news/my-article-slug/photo-02.jpg", align: "top" },
    "news/my-article-slug/photo-03.jpg",     // a bare string also works (end gallery, no caption)
  ],
  video: "news/my-article-slug/video.mp4",         // optional: self-hosted <video>
  videoWidth: 1080,                                // optional (set both): the video's intrinsic
  videoHeight: 1920,                               // pixels — reserves its frame while loading
  videoWebm: "news/my-article-slug/video.webm",    // optional: VP9/AV1 open-codec fallback source
  poster: "news/my-article-slug/video-cover.jpg",  // optional: still shown before the video plays
  captions: "news/my-article-slug/video.vtt",      // optional: WebVTT captions track for the video
  body: [
    "First paragraph. Use **double asterisks** for inline bold.",
    "• A bullet — prefix a paragraph with a literal '• ' (there is no Markdown list syntax).",
    "Second paragraph.",
  ],
  // ---- Optional SEO fields (used in JSON-LD / RSS / JSON Feed) ----
  keywords: ["topic one", "topic two"],      // string[] → Article.keywords + feed tags
  articleSection: "Conferences and Awards",  // string   → Article.articleSection
  topics: [                                  // {name, sameAs}[] → Article.about
    { name: "Vehicle-to-Grid", sameAs: "https://en.wikipedia.org/wiki/Vehicle-to-grid" },
  ],
  sources: [                                 // optional, shown under the article
    { label: "Source name", href: "https://example.com" },
  ],
});
```

4. That's it: the article is auto-discovered at build time and, on the next deploy (a git push), will appear at `/news/my-article-slug`, on the homepage News preview (if among the 3 most recent), and on the `/news` list page. No edits to `data.js` or `index.html` needed.

### Fields

| Field | Required | Type | Used for |
|-------|----------|------|----------|
| `slug` | ✅ | string | URL `/news/<slug>`; must equal the folder name (lowercase letters, digits and hyphens only) |
| `date` | ✅ | `YYYY-MM-DD` | Sorting (newest first), sitemap/RSS/feed dates, and the date readers see, written out in American order ("May 12, 2026") in the news row and on the article |
| `dateUpdated` | optional | `YYYY-MM-DD` | Post-publication edit date (must be ≥ `date`): JSON-LD `dateModified`, `article:modified_time`, sitemap `<lastmod>`, JSON Feed `date_modified` |
| `title` | ✅ | string | Heading, `<title>`, JSON-LD headline |
| `seoTitle` | optional | string | Shorter wording for the `<title>` tag only (search results, browser tab). The page heading, `og:title` and JSON-LD keep `title`. Needed whenever `title` + ` - Lampros Konstantellos` runs past 60 characters — `npm test` fails until it fits |
| `excerpt` | ✅ | string | News row preview (desktop and tablet), RSS/feed summary, and the meta description when `seoDescription` is absent |
| `body` | ✅ | string[] | Article paragraphs (`**bold**` supported); also JSON-LD `articleBody` |
| `category` | ✅ | string | The kind of piece, shown first on the meta line of the news row (before the date) and used by the `/news` filter pills. Use one of the existing ones: `Conferences`, `Projects`, `Training`, `Perspectives`. A new value adds a new pill, so keep the set small (`npm test` fails past six) |
| `seoDescription` | optional | string | Shorter (≤~160 char) meta/OG/Twitter/JSON-LD description; falls back to `excerpt` when omitted |
| `location` | optional | string | Shown after the date |
| `cover` | optional | path | News row thumbnail + article cover (`og:image` for the article) |
| `coverWidth` / `coverHeight` | optional | number | The cover **source file's** natural pixels (set both) — lets the responsive `srcset` advertise the real width of the full-size variant instead of the 2200px cap, so browsers stop over-fetching. Read them off the file (e.g. `npx sharp-cli metadata` or any image viewer) |
| `coverAlign` | optional | `"top"` | Crop the cover + row thumbnail from the top instead of the center |
| `photos` | optional | (string \| `{ src, align?, after?, caption?, width?, height? }`)[] | Article photos — see [Photos](#photos) below |
| `video` | optional | path | Self-hosted `<video>` embed (e.g. `news/<slug>/video.mp4`) |
| `videoWebm` | optional | path | VP9/AV1 WebM fallback `<source>` for browsers without the H.264 decoder |
| `poster` | optional | path | Still image shown before the video plays (no poster is shown if omitted) |
| `captions` | optional | path | WebVTT (`.vtt`) captions track for the video; renders as a default `<track kind="captions">` (English) |
| `videoAfter` | optional | number | Render the video inline right after this body paragraph index (default: after the body) |
| `videoWidth` / `videoHeight` | optional | number | The video's intrinsic pixels (set both) — reserves its frame before the poster loads, so the page doesn't shift |
| `keywords` | optional | string[] | JSON-LD `keywords` + JSON Feed `tags` |
| `articleSection` | optional | string | JSON-LD `articleSection` |
| `topics` | optional | `{ name, sameAs }`[] | JSON-LD `about` |
| `sources` | optional | `{ label, href }`[] | Source links under the article |

### Photos

Each entry in `photos` is either a bare path string or an object `{ src, align?, after?, caption?, width?, height? }`:

- **`after`** (number) — render the photo **inline**, right after the `body` paragraph at that (0-based) index, instead of in the end gallery. Inline photos show whole, at their natural aspect ratio (portrait or landscape), capped in size. Anchoring to a bullet paragraph in the middle of a list renders the photo **inside that bullet's list item** — the list stays one list for assistive tech.
- **`caption`** (string) — a short caption shown beneath an inline photo (also used as its alt text).
- **Pairs** — two inline photos with the **same `after`**, both with `width`/`height` and the same orientation, render **side by side** as one row, each cropped to the shared ratio (4:3 landscape, 3:4 portrait). One photo, three or more, or mixed orientations stack one under the other as usual.
- **`align: "top"`** — for a **gallery** photo (one without `after`), crop from the top instead of the center when the subject sits high in the frame. Gallery photos are shown in a 4:3 grid.
- **`width` / `height`** (numbers, set both) — the photo's intrinsic pixel size. Worth adding on **inline** photos: the browser then reserves the figure's space before the image loads, so the article doesn't jump mid-read. (Gallery tiles are fixed 4:3 and don't need it.)
- A **bare string** is shorthand for `{ src }` — an uncaptioned gallery photo.

Photos without `after` collect into a gallery grid at the end of the article. Both inline and gallery photos open in a full-screen lightbox on click (or Enter/Space when focused).

**Render order** of an article: date and location line → title → cover → body paragraphs (with any inline photos — and the video, if `videoAfter` is set — interleaved) → video (if not placed inline) → end gallery → share row → sources → **More news** (the three articles nearest to it by date). Title, cover and text all span the full container width, the same as the header; a single inline photo is capped at 760px and centered.

### SEO checklist

Everything page-level (title, canonical, Open Graph/Twitter tags, `Article`
JSON-LD, `sitemap.xml`, `rss.xml`, `feed.json`) is generated automatically at
build time — you only supply good inputs:

1. **`excerpt`** — one or two sentences; it is the news row preview, the feed
   summary, and the meta description fallback.
2. **`seoDescription`** — add it when the excerpt runs past ~160 characters, so
   Google shows a clean snippet instead of truncating.
2b. **`seoTitle`** — search results show about 60 characters of a title, and
   every title gets ` - Lampros Konstantellos` (24 characters) appended. When
   the headline is longer than about 36 characters, add a shorter `seoTitle`
   (the event and place are enough) so the result is not cut mid-word and the
   name stays visible.
3. **`keywords` / `articleSection` / `topics`** — power JSON-LD rich results
   and feed tags. `topics` entries become `Article.about` entities: point
   `sameAs` at the canonical English Wikipedia page for the concept (e.g.
   `https://en.wikipedia.org/wiki/Vehicle-to-grid`) so engines and AI systems
   resolve what the article is *about* as a knowledge-graph entity, not a
   keyword string. Two or three per article, only where a clear canonical
   page exists — validation rejects anything that is not `{ name, sameAs }`
   with an http(s) URL.
3b. **`dateUpdated`** — set it (≥ `date`) whenever you materially edit a
   published article. It drives `dateModified`, `article:modified_time`, the
   sitemap `<lastmod>` and the JSON Feed's `date_modified` — without it an
   edit is invisible to crawlers.
4. **`cover.jpg`** — commit the raw image; the build derives the 1200×630
   `cover-og.jpg` social card (smart-cropped) that LinkedIn/WhatsApp show on
   shares, plus the `.webp`/`.avif` variants the page serves.
5. **Bold sparingly** — `**bold**` phrases render highlighted on the page and
   are stripped to plain text in JSON-LD and the feeds.

### Body formatting

`body` is an array of strings, each rendered as one `<p>`. The only inline formatting is **`**bold**`** (double asterisks) — there is no Markdown link or list syntax. For a bulleted list, make each bullet its own `body` entry beginning with a literal `• ` (see `renewable-energytech-expo-thessaloniki/article.js`); consecutive bullet entries render as one real `<ul>` list (proper screen-reader semantics, left-aligned with a hanging indent) while the machine-readable body text (JSON-LD, feeds) keeps the literal bullets.

A paragraph that is **entirely** bold (`"**Key points:**"` — the section-heading idiom every article already uses) renders as a real `<h2>` styled like the old bold paragraph, so screen-reader users can jump between sections with heading navigation. Partially-bold paragraphs render as normal `<p>` text.

Validation lives in `article-schema.js` (`validateArticle`) and runs in **both**
the browser (`defineArticle`, throwing a clear console error) and the server
(`loadArticleMeta`, which logs and skips an invalid article so bad data never
reaches the feeds). It enforces: the required fields; that `date` (and the
optional `dateUpdated`) is a **real** `YYYY-MM-DD` calendar day; that `slug`
is lowercase letters/digits/hyphens only; that `body` is a non-empty array
and `photos`/`sources`/`keywords`/`topics` are arrays; that every asset path
(`cover`, `video`, `videoWebm`, `poster`, `captions`, `photos[].src`) points
inside the article's own `news/<slug>/` folder; that each `sources` entry is
`{ href, label }` with an `http(s)` URL; that
`title`/`excerpt`/`seoDescription` contain no control characters
(they would break the XML feeds); that `videoWidth`/`videoHeight` (and a
photo's `width`/`height`) are positive numbers set together; and that
`videoAfter` and each photo's `after` are integers that point at an existing
`body` paragraph. The **slug = folder name** rule is enforced one level up,
where the folder is actually known: `loadArticleMeta` (used by both the
server and the static build) refuses an article whose `slug` field diverges
from its folder — the generated `/news/<slug>` URLs would point nowhere. (The
browser cannot see folders, so `defineArticle` alone cannot catch this one;
the skip happens where the `<script>` tags are injected, so a divergent
article simply never ships, with the error named in the build/server log.) The legacy
`(window.NEWS_ARTICLES = window.NEWS_ARTICLES || []).push({ ... })` form
still works if you ever need it.

## Publishing checklist

1. **Build:** `npm run build` — compiles the JSX and generates the `.webp`/`.avif`
   siblings plus the article's `cover-og.jpg` social crop.
2. **Test:** `npm test` — the suite must stay green (it validates every
   discovered article, the feeds, and the sitemap). Watch the log for a
   `Skipping article "<slug>"` error naming your slug: an invalid article is
   **skipped with a message**, not shipped broken (`npm start` prints the same
   error on boot).
3. **Preview:** `npm start` → open `http://localhost:3000/news/<slug>` and the
   homepage. Check the news row, the cover crop, inline photos/captions, the
   gallery, the video (if any), and the share row.
4. **Ship:** commit the folder (only source `.jpg`/`.png`/`.mp4` — generated
   variants are gitignored) and push. Cloudflare Pages builds and deploys
   automatically; the article also enters `sitemap.xml`, `rss.xml`, and
   `feed.json` on its own.

## Common mistakes

- **`slug` ≠ folder name** — the two must match exactly, or the article is
  rejected at build time (the URLs would otherwise point nowhere).
- **Date format** — `date` must be `YYYY-MM-DD`. It is the only date field:
  the site writes it out for readers ("May 12, 2026"), so there is no separate
  label to keep in step. Articles sort by `date`, so a typo reorders the list.
- **Paths without the folder prefix** — every `cover`/`photos`/`video` path
  starts with `news/<slug>/…`, not just the filename.
- **Uppercase asset filenames** — asset paths allow lowercase letters, digits,
  dot, dash and underscore only. Rename a camera original like `IMG_1234.JPG`
  (e.g. to `photo-01.jpg`) before referencing it; validation rejects it with
  exactly this hint.
- **Committing generated files** — never commit `.webp`, `.avif`, or
  `cover-og.jpg`; the build regenerates them (they are gitignored anyway).
- **Huge originals are fine** — the pipeline caps display variants at 2200px
  wide and serves those; the raw file stays as the fallback. But a video ships
  as-is: keep `video.mp4` reasonably sized (and remux with `+faststart` so
  playback starts before the whole file downloads).
- **`after` is 0-based** — `after: 1` places a photo after the *second* body
  paragraph.

## Folder structure

```
news/
├── README.md
└── ai-hub-mayor-western-achaia/
    ├── article.js            ← article text, metadata, sources
    ├── cover.jpg             ← row thumbnail / article cover
    ├── photo-01.jpg          ← optional in-article gallery
    ├── photo-02.jpg
    └── photo-03.jpg
```

## Routes

- `/`: homepage with News preview (max 3, newest first)
- `/news`: full list of all articles
- `/news/<slug>`: single article view

## Tweaking the homepage cap

Edit `LIMITS.newsPreview` in `/data.js` (default: `3`). The "View all" link automatically appears on the homepage when there are more articles than the cap.

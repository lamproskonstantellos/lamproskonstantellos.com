/* ============================================================
   ui-helpers.js — shared UI logic (share links, scroll-spy,
   publications filters/grouping, hero joiner, responsive image
   variants: widths, cap, srcset builder, sizes attributes)
   ------------------------------------------------------------
   Pure functions behind the article share row, the homepage
   scroll-spy nav, the /publications filter pills + year groups,
   the hero headline joiners, and the responsive-image vocabulary
   shared by <Picture>, the server's preloads, the static build
   and scripts/optimize-images.js. No React, no DOM, no Node APIs
   — so the logic loads identically in the browser (window
   globals) and in Node (require) and is unit-testable without
   compiling JSX, exactly like routes.js / site.config.js.
   ============================================================ */

(function () {
  // Social share targets for a canonical article URL.
  function shareLinks(url) {
    return {
      linkedin:
        "https://www.linkedin.com/sharing/share-offsite/?url=" +
        encodeURIComponent(url),
    };
  }

  // Scroll-spy: which section should the nav highlight?
  //
  // `entries` — the latest observation per section, in any order, each
  // { id, ratio, top }:
  //   - ratio: intersection ratio with the thin band near the viewport
  //            top (> 0 means the section currently crosses the band)
  //   - top:   the section's top edge relative to the band top, in px
  //            (negative = its top edge has scrolled above the band)
  // `ids` — the section ids in document order.
  //
  // Returns the id of the section crossing the band; when two sections
  // straddle the band boundary, the later one (whose top edge has
  // entered the band) wins. When nothing crosses — e.g. a short last
  // section fully above the band at the bottom of the page — returns
  // the last section whose top edge has passed above the band. Returns
  // null while the viewport is still above the first section.
  function pickActiveSection(entries, ids) {
    const byId = {};
    for (const e of entries || []) {
      if (e && e.id) byId[e.id] = e;
    }
    let crossing = null;
    let passed = null;
    for (const id of ids || []) {
      const e = byId[id];
      if (!e) continue;
      if (e.ratio > 0) crossing = id;
      else if (e.top < 0) passed = id;
    }
    return crossing || passed;
  }

  // /publications filter pills. Two data fields drive the split:
  //   - `type` marks non-peer-reviewed work (thesis / report);
  //   - `kind: "journal"` marks a peer-reviewed entry as a journal article.
  // Peer-reviewed entries WITHOUT kind: "journal" count as conference papers
  // (the safe default: a forgotten `kind` can only under-claim, never file a
  // conference paper as a journal article). The three category pills
  // partition the set — journals + conferences + reports = every entry, with
  // no overlap — and All spans it.
  const PUB_FILTERS = [
    { id: "all", label: "All", match: () => true },
    { id: "journals", label: "Journal articles", match: (p) => !p.type && p.kind === "journal" },
    { id: "conferences", label: "Conference papers", match: (p) => !p.type && p.kind !== "journal" },
    { id: "reports", label: "Theses & reports", match: (p) => Boolean(p.type) },
  ];

  // Group an already newest-first publications list by consecutive year, so
  // each year renders once as a large group label beside/above its entries.
  function groupPublicationsByYear(items) {
    const groups = [];
    for (const pub of items || []) {
      const last = groups[groups.length - 1];
      if (last && last.year === pub.year) last.items.push(pub);
      else groups.push({ year: pub.year, items: [pub] });
    }
    return groups;
  }

  // The DOI at the tail of an IEEE-style citation ("… doi: 10.xxxx/yyyy."),
  // or null. Trailing punctuation is citation punctuation, not part of the
  // DOI (a comma- or paren-suffixed capture would 404 at doi.org). One
  // implementation for the visible DOI link and the JSON-LD identifier.
  function doiFromCitation(citation) {
    if (typeof citation !== "string") return null;
    const m = citation.match(/\bdoi:\s*(10\.\S+?)[.,;)\]]*\s*$/i);
    return m ? m[1] : null;
  }

  // Joiner that follows the i-th of n emphasized hero phrases, so the headline
  // reads as an Oxford-comma list ending in a period:
  //   ["a"]            → "a."
  //   ["a","b"]        → "a, and b."
  //   ["a","b","c"]    → "a, b, and c."
  function headlineJoiner(index, total) {
    if (index === total - 1) return ".";
    if (index === total - 2) return ", and ";
    return ", ";
  }

  // ---- Responsive image variants --------------------------------------------
  // scripts/optimize-images.js emits, per raster image, `<base>-<w>.webp/.avif`
  // for each width here plus a full-size `<base>.webp/.avif` capped at
  // IMAGE_MAX_WIDTH. imageSrcset() describes exactly that set, so the
  // <Picture> sources, the server's preload imagesrcset, and the generated
  // files can never drift.
  //
  // The full variant's REAL width is what sharp's fit:"inside" produces —
  // both dimensions capped, so a portrait source tops out well under
  // IMAGE_MAX_WIDTH wide (a 3:4 photo at 1650px, a square at 2200÷1=2200 —
  // but a 1023px original stays 1023). When the caller passes the source's
  // natural dimensions, the descriptor states that real width; a lying
  // "2200w" made DPR-2 screens pick the full candidate for slots the 960w
  // file already covered, and hid that no better candidate exists. Without
  // dimensions the cap remains the descriptor — it only ever overstates the
  // LARGEST candidate, which at worst re-picks the pre-variants fallback.
  // Callers must pass the SAME dimensions in both worlds (article data /
  // site config), or the SSR markup and the client would disagree.
  const IMAGE_WIDTH_VARIANTS = [480, 960];
  const IMAGE_MAX_WIDTH = 2200;
  function fullVariantWidth(natural) {
    const w = natural && Number(natural.width);
    const h = natural && Number(natural.height);
    if (!(w > 0) || !(h > 0)) return IMAGE_MAX_WIDTH;
    const scale = Math.min(IMAGE_MAX_WIDTH / w, IMAGE_MAX_WIDTH / h, 1);
    return Math.round(w * scale);
  }
  function imageSrcset(src, ext, natural) {
    const base = String(src).replace(/\.(jpe?g|png)$/i, "");
    if (base === src) return null; // not a raster the pipeline optimizes
    return IMAGE_WIDTH_VARIANTS.map((w) => `${base}-${w}.${ext} ${w}w`)
      .concat(`${base}.${ext} ${fullVariantWidth(natural)}w`)
      .join(", ");
  }

  // sizes attributes shared between the components and the server-side
  // preloads (they MUST match, or the browser preloads one candidate and
  // renders another — a double download).
  // Portrait: the 96px intro card in the phone hero (up to 600px), and the
  // 132px tile in the About sidebar above that. One string for both
  // <Picture>s and the home preload — they MUST match, or the browser
  // preloads one candidate and renders another.
  const HERO_IMG_SIZES = "(max-width: 600px) 96px, 132px";
  const ARTICLE_COVER_SIZES = "(max-width: 1100px) 100vw, 1044px";
  // A single inline landscape figure is capped at 760px inside the text.
  const ARTICLE_FIGURE_SIZES = "(max-width: 816px) 100vw, 760px";
  // Two same-orientation photos anchored to one paragraph sit side by side:
  // half the 1044px container each (minus the 16px gap), stacked below 560px.
  const ARTICLE_PAIR_SIZES = "(max-width: 560px) 100vw, (max-width: 1100px) 50vw, 514px";
  // Inline article figures cap portrait photos by HEIGHT (max-height: 70vh),
  // so a portrait figure renders far narrower than the 720px column —
  // claiming the column width made DPR-2 laptops fetch the full-size
  // candidate where the 960w one covers the real box. sizes cannot express
  // a vh-derived width, so a conservative fixed bound stands in for the
  // desktop case.
  const ARTICLE_PORTRAIT_SIZES = "(max-width: 776px) 100vw, 480px";
  // News cards live in the 1100px-capped container (28px side padding,
  // 16px gaps): three columns of at most ~338px on desktop, two above
  // 640px. The former bare "50vw, 33vw" claimed the viewport fraction with
  // no cap, so a 1920px desktop fetched the 960w cover for a 336px slot on
  // every card.
  const NEWS_CARD_SIZES =
    "(max-width: 640px) calc(100vw - 56px), (max-width: 1024px) calc(50vw - 36px), 338px";

  // The /news filter pills: one per article category, most articles first
  // (ties keep first-appearance order, i.e. newest article first), each with
  // its count. Articles without a category only show under "All".
  function newsCategories(articles) {
    const counts = new Map();
    for (const a of Array.isArray(articles) ? articles : []) {
      if (a && typeof a.category === "string" && a.category.trim()) {
        counts.set(a.category, (counts.get(a.category) || 0) + 1);
      }
    }
    return [...counts.entries()]
      .map(([name, count], order) => ({ name, count, order }))
      .sort((x, y) => y.count - x.count || x.order - y.order)
      .map(({ name, count }) => ({ name, count }));
  }

  const api = {
    shareLinks,
    pickActiveSection,
    PUB_FILTERS,
    groupPublicationsByYear,
    doiFromCitation,
    newsCategories,
    headlineJoiner,
    imageSrcset,
    fullVariantWidth,
    IMAGE_WIDTH_VARIANTS,
    IMAGE_MAX_WIDTH,
    HERO_IMG_SIZES,
    ARTICLE_COVER_SIZES,
    ARTICLE_FIGURE_SIZES,
    ARTICLE_PAIR_SIZES,
    ARTICLE_PORTRAIT_SIZES,
    NEWS_CARD_SIZES,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  if (typeof window !== "undefined") {
    Object.assign(window, api);
  }
})();

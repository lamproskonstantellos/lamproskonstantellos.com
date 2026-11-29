/* global React, Icon, Picture, SITE, getRecentNews, getArticle, LIMITS,
   asset, routeToPath, handleAnchorClick, shareLinks, copyTextToClipboard,
   renderInline, SectionHeader, ViewAllLink, DotItems, formatArticleDate,
   ARTICLE_COVER_SIZES,
   ARTICLE_FIGURE_SIZES, ARTICLE_PAIR_SIZES, ARTICLE_PORTRAIT_SIZES,
   NEWS_THUMB_SIZES, newsCategories */

/* ============================================================
   NEWS / ARTICLES
   - NewsRow:         one article as a row (thumbnail + text)
   - NewsList:        rows without the year rail (home, More news)
   - NewsYearGroups:  rows beside the year rail (/news)
   - NewsPreview:     homepage section, capped at LIMITS
   - NewsListPage:    /news full list
   - Article:         /news/<slug> full article view
   ============================================================ */

// One article as a row: the cover as a thumbnail, then one meta line
// (category, date, place), the title, the excerpt and "Read article". The
// same row on the homepage, on /news and under an article (More news), so an
// article looks the same wherever it is listed. The whole row is one link.
function NewsRow({ article, navigate, from, headingLevel = "h3" }) {
  const Title = headingLevel;
  const route = { page: "article", slug: article.slug };
  return (
    <a
      className="news-row"
      href={routeToPath(route)}
      onClick={(e) => handleAnchorClick(e, navigate, route, { from })}
    >
      <div className={"cover" + (article.coverAlign === "top" ? " cover-align-top" : "")}>
        {/* alt="" — the row is ONE link whose accessible name is the visible
            title beside it; a title-alt here would announce it twice. */}
        {article.cover
          ? <Picture
              src={asset(article.cover)}
              alt=""
              width="400"
              height="250"
              natural={article.coverWidth ? { width: article.coverWidth, height: article.coverHeight } : undefined}
              sizes={NEWS_THUMB_SIZES}
            />
          : /* Cover-less fallback: purely decorative hatch (aria-hidden and
               empty — the row's accessible name is the title). */
            <div className="ph" aria-hidden="true" />}
      </div>
      <div className="body">
        <div className="meta">
          {article.category && <span className="dot-item cat">{article.category}</span>}
          <span className="dot-item">{formatArticleDate(article.date)}</span>
          {article.location && <span className="dot-item place">{article.location}</span>}
        </div>
        <Title className="news-title">{article.title}</Title>
        <p>{article.excerpt}</p>
        <span className="read">Read article</span>
      </div>
    </a>
  );
}

// Rows without the year rail: the homepage preview and More news, which only
// ever show three articles.
function NewsList({ items, navigate, from }) {
  return (
    <div className="news-list">
      {items.map((n) => (
        <NewsRow key={n.slug} article={n} navigate={navigate} from={from} />
      ))}
    </div>
  );
}

// /news: the same year rail as /publications, with the rows beside it.
function NewsYearGroups({ items, navigate }) {
  const groups = [];
  for (const n of items) {
    const year = n.date.slice(0, 4);
    const last = groups[groups.length - 1];
    if (last && last.year === year) last.items.push(n);
    else groups.push({ year, items: [n] });
  }
  return groups.map((g) => (
    <section className="news-year-group" key={g.year}>
      <h2 className="news-year">{g.year}</h2>
      <div className="news-year-items">
        {g.items.map((n) => (
          <NewsRow key={n.slug} article={n} navigate={navigate} from="news-list" headingLevel="h3" />
        ))}
      </div>
    </section>
  ));
}

function NewsPreview({ navigate }) {
  const limit = LIMITS.newsPreview;
  const items = getRecentNews(limit);
  const showViewAll = getRecentNews().length > limit;

  return (
    <section className="block" id="news">
      <SectionHeader
        title="News"
        action={showViewAll ? (
          <ViewAllLink
            href="/news"
            label="View all news"
            onClick={(e) => handleAnchorClick(e, navigate, { page: "news-list" })}
          />
        ) : null}
      />
      <NewsList items={items} navigate={navigate} from="home" />
    </section>
  );
}

function NewsListPage({ navigate }) {
  const items = getRecentNews();
  // Category filter: "all" or a category name. The pills come from the
  // articles themselves (ui-helpers newsCategories), so a new category shows
  // up on its own. The pre-rendered page is the unfiltered list.
  const [category, setCategory] = React.useState("all");
  const categories = newsCategories(items);
  const shown = category === "all" ? items : items.filter((n) => n.category === category);

  // Scroll-to-top on arrival is handled by App.navigate (fresh navigations
  // only); Back/Forward scroll comes from the app's own restoreScroll in the
  // popstate handler (history.scrollRestoration is "manual").

  const backRoute = { page: "home", section: "news" };

  return (
    <div className="page list-page">
      <a
        className="back-link"
        href={routeToPath(backRoute)}
        aria-label="Back to home"
        onClick={(e) => handleAnchorClick(e, navigate, backRoute)}
      >
        Back
      </a>
      <header className="list-header">
        <h1>News</h1>
        <p>Conferences, forums, awards, and project milestones, ordered from most recent.</p>
      </header>
      {categories.length > 1 && (
        <div className="pub-filters" role="group" aria-label="Filter news">
          <button
            type="button"
            className={`pub-filter${category === "all" ? " active" : ""}`}
            aria-pressed={category === "all"}
            onClick={() => setCategory("all")}
          >
            All ({items.length})
          </button>
          {categories.map((c) => (
            <button
              key={c.name}
              type="button"
              className={`pub-filter${category === c.name ? " active" : ""}`}
              aria-pressed={category === c.name}
              onClick={() => setCategory(c.name)}
            >
              {c.name} ({c.count})
            </button>
          ))}
        </div>
      )}
      {items.length === 0 ? (
        <p className="list-empty">No articles yet.</p>
      ) : (
        <div className="news-groups">
          <NewsYearGroups items={shown} navigate={navigate} />
        </div>
      )}
    </div>
  );
}

function Lightbox({ photos, index, onIndex, onClose }) {
  const closeRef = React.useRef(null);
  const dialogRef = React.useRef(null);
  const count = photos.length;
  const multi = count > 1;
  const current = photos[index] || photos[0];

  // Keep the latest index/handlers in a ref so the key listener (bound once, so
  // the scroll lock + focus restore run only on open/close) always sees the
  // current photo when Arrow keys page through a multi-photo gallery.
  const nav = React.useRef();
  nav.current = { index, count, onIndex, onClose };

  React.useEffect(() => {
    const triggerEl = document.activeElement;
    const onKey = (e) => {
      const s = nav.current;
      if (e.key === "Escape") { s.onClose(); return; }
      if (s.count > 1 && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        const delta = e.key === "ArrowRight" ? 1 : -1;
        s.onIndex((s.index + delta + s.count) % s.count);
        return;
      }
      // Trap Tab / Shift+Tab within the dialog's controls (close + prev/next).
      if (e.key === "Tab") {
        const focusables = dialogRef.current
          ? Array.from(dialogRef.current.querySelectorAll("button"))
          : [];
        if (!focusables.length) { e.preventDefault(); return; }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const inside = dialogRef.current && dialogRef.current.contains(active);
        if (e.shiftKey && (active === first || !inside)) {
          e.preventDefault(); last.focus();
        } else if (!e.shiftKey && (active === last || !inside)) {
          e.preventDefault(); first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    // Scroll lock goes on <html>, not just <body>: styles.css sets an explicit
    // overflow-y on the root element (scrollbar-gutter reservation), and once
    // the root has its own overflow the body's no longer propagates to the
    // viewport — so hiding only body left the page scrollable behind the modal.
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    if (closeRef.current) closeRef.current.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      if (triggerEl && typeof triggerEl.focus === "function") triggerEl.focus();
    };
  }, []);

  const page = (delta) => (e) => {
    e.stopPropagation();
    onIndex((index + delta + count) % count);
  };

  // Same AVIF → WebP → original negotiation the in-page <Picture> uses, so the
  // full-screen view doesn't re-download the multi-megabyte original when an
  // optimized sibling exists. display:contents (styles.css) keeps the <img>
  // the direct flex child so its max-width/height sizing is unchanged.
  const src = current.src;
  const isRaster = /\.(jpe?g|png)$/i.test(src);
  const base = isRaster ? src.replace(/\.(jpe?g|png)$/i, "") : null;
  const img = (
    <img
      className="lightbox-img"
      src={src}
      alt={current.alt || ""}
      loading="eager"
      decoding="async"
      onClick={(e) => e.stopPropagation()}
    />
  );

  return (
    <div
      className="lightbox"
      ref={dialogRef}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      // Static name: several screen readers re-announce a CHANGED aria-label
      // on the focused container, which doubled up with the live region below
      // on every photo change. The live region is the sole position announcer.
      aria-label="Photo viewer"
    >
      <button
        type="button"
        className="lightbox-close"
        ref={closeRef}
        aria-label="Close photo viewer"
        onClick={(e) => { e.stopPropagation(); onClose(); }}
      >
        ×
      </button>
      {multi && (
        <button
          type="button"
          className="lightbox-nav lightbox-prev"
          aria-label="Previous photo"
          onClick={page(-1)}
        >
          ‹
        </button>
      )}
      {isRaster ? (
        <picture>
          <source srcSet={`${base}.avif`} type="image/avif" />
          <source srcSet={`${base}.webp`} type="image/webp" />
          {img}
        </picture>
      ) : img}
      {multi && (
        <button
          type="button"
          className="lightbox-nav lightbox-next"
          aria-label="Next photo"
          onClick={page(1)}
        >
          ›
        </button>
      )}
      {multi && (
        <div className="lightbox-counter" aria-hidden="true">{index + 1} / {count}</div>
      )}
      {/* Paging keeps focus on the Prev/Next button, so nothing re-announces on
          its own: this live region speaks each photo change. (The visible
          counter above is aria-hidden — this is its accessible counterpart.) */}
      {multi && (
        <span className="sr-only" aria-live="polite">
          {`Photo ${index + 1} of ${count}${current.alt ? `: ${current.alt}` : ""}`}
        </span>
      )}
    </div>
  );
}

function ArticleShare({ article }) {
  // Canonical URL from config — never window.location, which on this SPA can
  // carry transient state (hash, history entries) that must not be shared.
  const url = SITE.url + "/news/" + article.slug;
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef(null);
  // The clipboard promise can resolve AFTER unmount (copy, then immediately
  // navigate Back): the unmount cleanup has already run by then, so without
  // the mounted guard markCopied armed a fresh 1.8s timer nothing would clear.
  const mounted = React.useRef(true);

  React.useEffect(() => {
    // Body re-arms the flag: a cleanup+re-run cycle (StrictMode
    // double-invoke, future reusable state) must not leave it stuck false.
    mounted.current = true;
    return () => { mounted.current = false; clearTimeout(copyTimer.current); };
  }, []);

  const markCopied = () => {
    if (!mounted.current) return;
    setCopied(true);
    clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 1800);
  };

  // Clipboard write (async API + execCommand fallback) lives in shared.jsx —
  // the same helper the publication Cite button and the contact email use.
  const copyUrl = () => {
    copyTextToClipboard(url).then((ok) => { if (ok) markCopied(); });
  };

  // Mount-gated, not a render-time capability read: the pre-rendered markup
  // is built where navigator does not exist, so deciding during render would
  // make hydration disagree with the server HTML on share-capable devices.
  // The button appearing right after hydration is the standard trade.
  const [canNativeShare, setCanNativeShare] = React.useState(false);
  React.useEffect(() => {
    if (navigator.share) setCanNativeShare(true);
  }, []);
  const nativeShare = () => {
    // Rejects with AbortError when the user dismisses the sheet — not an error.
    navigator.share({ title: article.title, url }).catch(() => {});
  };

  return (
    <div className="article-share">
      <span className="share-label">Share:</span>
      <a
        href={shareLinks(url).linkedin}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Share on LinkedIn"
      >
        <Icon.brandLinkedin /> LinkedIn
      </a>
      {/* Static aria-label: the visible text flips to "Copied!" as sighted
          feedback, but a CHANGED accessible name on the focused button is
          re-announced by several screen readers and doubled up with the live
          region below — same pattern as the contact email card. The live
          region is the sole announcer. */}
      <button
        type="button"
        className={copied ? "copied" : ""}
        aria-label="Copy link"
        onClick={copyUrl}
      >
        {copied
          ? <Icon.check />
          : <Icon.link />}
        {copied ? "Copied!" : "Copy link"}
      </button>
      {canNativeShare && (
        <button type="button" onClick={nativeShare}>
          <Icon.arrowUR /> Share
        </button>
      )}
      <span className="sr-only" aria-live="polite">
        {copied ? "Link copied to clipboard" : ""}
      </span>
    </div>
  );
}

function Article({ slug, from, navigate }) {
  const article = React.useMemo(() => getArticle(slug), [slug]);
  // The lightbox pages across ALL of an article's photos; it holds the index of
  // the open photo (null when closed) into the flat `openable` list built below.
  const [lightboxIndex, setLightboxIndex] = React.useState(null);
  const closeLightbox = React.useCallback(() => setLightboxIndex(null), []);

  // Scroll-to-top on a fresh navigation is handled centrally in App.navigate
  // (push/link only); Back/Forward scroll comes from the app's restoreScroll
  // in the popstate handler (history.scrollRestoration is "manual"), so a
  // popstate remount is not yanked to the top.

  // The visible label is always "Back"; the destination still depends on where
  // the reader came from (home News section vs the /news list), so the
  // aria-label names it — identically-labelled links with different targets
  // are ambiguous in a screen reader's link list. `from` arrives as a prop
  // (App mirrors it from history state onto the route): reading
  // window.history.state here during render was a non-reactive external read,
  // correct only because navigate() happened to pushState before setRoute.
  const backRoute = from === "home"
    ? { page: "home", section: "news" }
    : { page: "news-list" };
  const backLink = (
    <a
      className="back-link"
      href={routeToPath(backRoute)}
      aria-label={from === "home" ? "Back to home" : "Back to news"}
      onClick={(e) => handleAnchorClick(e, navigate, backRoute)}
    >
      Back
    </a>
  );

  // Unknown slugs never reach this component: App routes them to the shared
  // NotFound view (the static host serves the one 404.html for every
  // unmatched URL, so a distinct per-article not-found body could never
  // hydrate cleanly). The guard is defensive only.
  if (!article) return null;

  // A photo is a path string or { src, align?, after?, caption? }. Photos with
  // an integer `after` render inline right after that body paragraph (with an
  // optional caption); the rest fall back to the end-of-article gallery, so
  // articles that don't use `after` are unchanged.
  const photos = (article.photos || []).map((p) =>
    typeof p === "string" ? { src: p } : p
  );
  const photoAlt = (photo) => photo.caption || `Photo from “${article.title}”`;
  // Captions are authored as sentences ("What the photo shows." per the
  // docs' own template) — strip the trailing punctuation when composing the
  // opener label, or a screen reader announces "…Munich). in full screen"
  // as broken mid-sentence punctuation.
  const openLabel = (alt) => `Open ${String(alt).replace(/[.!?…]\s*$/, "")} in full screen`;
  // Flat list of every openable photo, in author order, that the lightbox pages
  // through with prev/next + Arrow keys. Each figure/gallery tile opens at its
  // own index into this list.
  const openable = photos.map((photo) => ({ src: asset(photo.src), alt: photoAlt(photo) }));

  const inlineAfter = new Map();
  const galleryPhotos = [];
  photos.forEach((photo, index) => {
    const entry = { photo, index };
    if (Number.isInteger(photo.after)) {
      const list = inlineAfter.get(photo.after) || [];
      list.push(entry);
      inlineAfter.set(photo.after, list);
    } else {
      galleryPhotos.push(entry);
    }
  });

  const openPhoto = (index) => (e) => {
    // Focus the trigger first so the Lightbox returns focus here on close, even
    // in browsers that don't focus a clicked div on mousedown (e.g. Safari).
    if (e && e.currentTarget && e.currentTarget.focus) e.currentTarget.focus();
    setLightboxIndex(index);
  };

  const isPortrait = (photo) =>
    photo.width && photo.height && Number(photo.height) > Number(photo.width);
  // Two photos anchored to the same paragraph, both with known dimensions and
  // the same orientation, render side by side as one balanced row; anything
  // else (one photo, three or more, mixed orientations) stacks as before.
  const isPair = (entries) =>
    entries.length === 2 &&
    entries.every((e) => e.photo.width && e.photo.height) &&
    Boolean(isPortrait(entries[0].photo)) === Boolean(isPortrait(entries[1].photo));

  const renderInlineFigure = ({ photo, index }, key, paired) => {
    const alt = photoAlt(photo);
    const open = openPhoto(index);
    // Portrait photos are height-capped (max-height: 70vh) and render far
    // narrower than the article column — advertise the narrower slot so the
    // browser picks the 960w candidate instead of the full-size one.
    const portrait = isPortrait(photo);
    return (
      <figure className={"article-figure" + (portrait ? " is-portrait" : "")} key={key}>
        <div
          className="figure-frame"
          role="button"
          tabIndex={0}
          aria-label={openLabel(alt)}
          onClick={open}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(e); }
          }}
        >
          {/* width/height (when the article provides them) let the browser
              reserve the figure's box from the intrinsic ratio before the
              image decodes — no layout shift mid-article.
              The image always carries its description as alt (the caption
              when there is one): alt is what image search reads, and an
              empty alt left every captioned photo invisible to it. The
              wrapping role="button" has its own aria-label, which is the
              accessible name assistive tech announces for the control, so
              the alt does not add a second reading there. */}
          <Picture
            src={asset(photo.src)}
            alt={alt}
            width={photo.width}
            height={photo.height}
            natural={photo.width ? { width: photo.width, height: photo.height } : undefined}
            sizes={paired ? ARTICLE_PAIR_SIZES : portrait ? ARTICLE_PORTRAIT_SIZES : ARTICLE_FIGURE_SIZES}
          />
        </div>
        {photo.caption && <figcaption>{photo.caption}</figcaption>}
      </figure>
    );
  };

  // The video renders inline right after body paragraph `videoAfter` when that
  // is an integer; otherwise it falls back to its default spot after the body.
  const videoAfter = Number.isInteger(article.videoAfter) ? article.videoAfter : null;
  const renderVideo = () => (
    <div className="article-video">
      {/* videoWidth/videoHeight (when the article provides them) reserve the
          frame before the poster loads, like width/height on an <img>. */}
      <video
        controls
        preload="metadata"
        aria-label={`Video: ${article.title}`}
        poster={article.poster ? asset(article.poster) : undefined}
        width={article.videoWidth}
        height={article.videoHeight}
      >
        <source src={asset(article.video)} type="video/mp4" />
        {/* Open-codec fallback: browsers built without the proprietary H.264
            decoder (e.g. some Linux Chromium packages) skip the MP4 and use the
            VP9/WebM here. Listed second so the universally hardware-decoded
            H.264 stays the default everywhere it is supported. */}
        {article.videoWebm && (
          <source src={asset(article.videoWebm)} type="video/webm" />
        )}
        {/* Captions render only when the article supplies a WebVTT file, so a
            clip with speech can be made accessible without shipping an empty
            placeholder track for silent b-roll. */}
        {article.captions && (
          <track kind="captions" srcLang="en" label="English" src={asset(article.captions)} default />
        )}
      </video>
    </div>
  );

  // "More news": the three articles nearest to this one in the newest-first
  // list (so a trip's sibling pieces surface next to each other), shown
  // newest first. Gives every article internal links to other articles.
  const related = (() => {
    const all = getRecentNews();
    const at = all.findIndex((n) => n.slug === article.slug);
    return all
      .map((n, i) => ({ n, i }))
      .filter((x) => x.i !== at)
      .sort((a, b) => Math.abs(a.i - at) - Math.abs(b.i - at) || a.i - b.i)
      .slice(0, 3)
      .sort((a, b) => a.i - b.i)
      .map((x) => x.n);
  })();

  return (
    <div className="page article">
      {backLink}
      <div className="article-meta">
        <DotItems items={[formatArticleDate(article.date), article.location]} />
      </div>
      <h1>{article.title}</h1>
      {article.cover && (
        <div className={"article-cover" + (article.coverAlign === "top" ? " cover-align-top" : "")}>
          {/* Eager + high priority: the cover is the page's LCP element and the
              server preloads its AVIF sibling — the two must stay in step
              (which is why `natural` comes from the ARTICLE DATA both worlds
              share, never from a server-side probe the client can't repeat). */}
          <Picture
            src={asset(article.cover)}
            alt={article.title}
            width="1280"
            height="720"
            natural={article.coverWidth ? { width: article.coverWidth, height: article.coverHeight } : undefined}
            sizes={ARTICLE_COVER_SIZES}
            loading="eager"
            fetchPriority="high"
          />
        </div>
      )}
      {/* Full-width layout: title, cover and text all span the same container
          as the header (logo to CV button). */}
      <div className="article-body">
        {/* Consecutive "• " entries render as ONE real <ul> so assistive
            tech announces "list, N items" instead of N bare paragraphs (the
            authored body keeps the literal bullets — see news/README.md; the
            glyph is stripped here and the list marker takes over). A figure
            or the video anchored to an index INSIDE the run renders inside
            that item's <li> (valid flow content there), so an attachment no
            longer splits one authored list into two.
            A paragraph that is ENTIRELY bold and ends with ":" is the
            authored section-heading idiom — it renders as a real <h2> so
            screen-reader heading navigation can move within the article
            (visually styled to match the old bold paragraph). */}
        {(() => {
          const isBullet = (s) => typeof s === "string" && s.startsWith("• ");
          const subhead = (s) =>
            typeof s === "string" && /^\*\*[^*]+\*\*$/.test(s) ? s.slice(2, -2) : null;
          const figures = (i) => {
            const entries = inlineAfter.get(i) || [];
            if (isPair(entries)) {
              return (
                <div className="article-figure-pair">
                  {entries.map((photo, j) => renderInlineFigure(photo, `fig-${i}-${j}`, true))}
                </div>
              );
            }
            return entries.map((photo, j) => renderInlineFigure(photo, `fig-${i}-${j}`));
          };
          const attachments = (i) => (
            <React.Fragment>
              {figures(i)}
              {article.video && videoAfter === i && renderVideo()}
            </React.Fragment>
          );
          const blocks = [];
          for (let i = 0; i < article.body.length; i++) {
            if (isBullet(article.body[i])) {
              const items = [i];
              while (i + 1 < article.body.length && isBullet(article.body[i + 1])) {
                i += 1;
                items.push(i);
              }
              blocks.push({ list: items, last: i });
            } else {
              blocks.push({ index: i, last: i });
            }
          }
          return blocks.map((b) => (
            <React.Fragment key={b.list ? `ul-${b.list[0]}` : `p-${b.index}`}>
              {b.list ? (
                <ul>
                  {b.list.map((i) => (
                    <li key={i}>
                      {renderInline(article.body[i].slice(2))}
                      {i !== b.last && attachments(i)}
                    </li>
                  ))}
                </ul>
              ) : subhead(article.body[b.index]) ? (
                <h2 className="article-subhead">{subhead(article.body[b.index])}</h2>
              ) : (
                <p>{renderInline(article.body[b.index])}</p>
              )}
              {attachments(b.last)}
            </React.Fragment>
          ));
        })()}
      </div>
      {article.video && videoAfter === null && renderVideo()}
      {galleryPhotos.length > 0 && (
        <div className="article-gallery">
          {galleryPhotos.map(({ photo, index }) => {
            const alt = photoAlt(photo);
            const open = openPhoto(index);
            return (
              <div
                className={"photo" + (photo.align === "top" ? " photo-align-top" : "")}
                key={index}
                role="button"
                tabIndex={0}
                aria-label={openLabel(alt)}
                onClick={open}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    open(e);
                  }
                }}
              >
                <Picture
                  src={asset(photo.src)}
                  alt={alt}
                  width="800"
                  height="600"
                  sizes="(max-width: 520px) 100vw, (max-width: 776px) 50vw, 230px"
                />
              </div>
            );
          })}
        </div>
      )}
      {lightboxIndex !== null && (
        <Lightbox
          photos={openable}
          index={lightboxIndex}
          onIndex={setLightboxIndex}
          onClose={closeLightbox}
        />
      )}
      <ArticleShare article={article} />
      {article.sources && article.sources.length > 0 && (
        <div className="article-sources">
          <span className="sources-label">Sources:</span>
          <DotItems items={article.sources.map((s) => (
            <a href={s.href} target="_blank" rel="noopener noreferrer">{s.label}</a>
          ))} />
        </div>
      )}
      {related.length > 0 && (
        <section className="article-related">
          <SectionHeader
            title="More news"
            action={
              <ViewAllLink
                href="/news"
                label="View all news"
                onClick={(e) => handleAnchorClick(e, navigate, { page: "news-list" })}
              />
            }
          />
          <NewsList items={related} navigate={navigate} />
        </section>
      )}
    </div>
  );
}

// Cross-bundle exports only — the row components stay module-local (their
// consumers all live in this file).
Object.assign(window, { NewsPreview, NewsListPage, Article });

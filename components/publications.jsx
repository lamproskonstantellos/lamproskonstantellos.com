/* global React, Icon, getRecentPublications, LIMITS,
   routeToPath, handleAnchorClick, PUB_FILTERS, groupPublicationsByYear,
   doiFromCitation, SectionHeader, ViewAllLink, renderInline, copyTextToClipboard */

/* ============================================================
   PUBLICATIONS
   One entry, one look: the homepage preview and /publications
   render the same year groups (year in the left rail, entries
   as hairline rows beside it).
   - PubMetaRow / PubLinks:   shared entry fragments
   - PublicationRow:          one entry
   - PublicationYearGroups:   year rail + rows (both pages)
   - PublicationsPreview:     homepage section, capped at LIMITS
   - PublicationsListPage:    /publications, filterable
   ============================================================ */

// Meta line (venue · location) with the award / type pill inline on the
// same row. The pill sits OUTSIDE .pub-meta so the uppercase/dot-separator
// styling of the meta items never leaks into it, and the last meta item keeps
// its :last-child status (no stray dot before the pill). The year is not
// repeated here: the year rail beside the entry carries it.
function PubMetaRow({ pub }) {
  return (
    <div className="pub-meta-row">
      <div className="pub-meta">
        {/* Each separator is glued to the token BEFORE it (inside the same
            nowrap item) so a wrapped meta line never starts with a stray "·"
            at narrow widths. */}
        <span className="pub-meta-item">{pub.venue}</span>
        {pub.location && <span className="pub-meta-item place">{pub.location}</span>}
      </div>
      {pub.award && <span className="pub-award">{pub.award}</span>}
      {pub.type && <span className="pub-type">{pub.type}</span>}
    </div>
  );
}

// "Cite" copies the entry's IEEE-style reference — the hand-checked `citation`
// string from data.js (exact pages/DOI as published). An entry without one
// falls back to a line assembled from the fields the card renders, so a new
// publication still gets a usable Cite before its citation is written.
function CiteButton({ pub }) {
  const [copied, setCopied] = React.useState(false);
  const copyTimer = React.useRef(null);
  // Guard against the clipboard promise resolving after unmount (see
  // ArticleShare) — it would otherwise arm a timer with no cleanup left.
  const mounted = React.useRef(true);
  React.useEffect(() => {
    // Body re-arms the flag: a cleanup+re-run cycle (StrictMode
    // double-invoke, future reusable state) must not leave it stuck false.
    mounted.current = true;
    return () => { mounted.current = false; clearTimeout(copyTimer.current); };
  }, []);

  const citation =
    pub.citation ||
    `${pub.authors.replace(/\*\*/g, "")}. ${pub.title}. ` +
    `${pub.venue}${pub.location ? `, ${pub.location}` : ""}.`;

  const copyCitation = () => {
    copyTextToClipboard(citation).then((ok) => {
      if (!ok || !mounted.current) return;
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 1800);
    });
  };

  return (
    <>
      {/* No `copied` class: .pub-cite's resting color is already the accent
          the other copy controls flip TO, so a class flip had nothing visible
          to add — the check icon + "Copied!" label + live region are the
          confirmation. The aria-label is STATIC (naming the work — five bare
          "Cite" buttons are indistinguishable in a screen reader's controls
          list) and also keeps the flipped visible text from re-announcing on
          the focused button alongside the live region. */}
      <button
        type="button"
        className="pub-cite"
        aria-label={`Copy citation for “${pub.title}”`}
        onClick={copyCitation}
      >
        {copied
          ? <Icon.check />
          : <Icon.copy />}
        {copied ? "Copied!" : "Cite"}
      </button>
      <span className="sr-only" aria-live="polite">
        {copied ? "Citation copied to clipboard" : ""}
      </span>
    </>
  );
}

function PubLinks({ pub }) {
  const links = pub.links;
  if (!links || links.length === 0) return null;
  // The DOI first, as a quiet link to doi.org: the persistent address an
  // academic reader looks for. Taken from the citation, the same source the
  // JSON-LD identifier uses (ui-helpers doiFromCitation).
  const doi = doiFromCitation(pub.citation);
  return (
    <div className="pub-links">
      {doi && (
        <a
          className="pub-doi"
          href={`https://doi.org/${doi}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`DOI ${doi}: “${pub.title}”`}
        >
          doi:{doi}
        </a>
      )}
      {/* aria-label ties the destination to the work: three bare "Zenodo"
          links pointing at three different records are indistinguishable in
          a screen reader's links list (same rule as the Back links). */}
      {links.map((l, j) => (
        <a
          key={j}
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${l.label}: “${pub.title}”`}
        >
          {l.label}
          <Icon.external />
        </a>
      ))}
      <CiteButton pub={pub} />
    </div>
  );
}

function PublicationsPreview({ navigate }) {
  const limit = LIMITS.publicationsPreview;
  const items = getRecentPublications(limit);
  const showViewAll = getRecentPublications().length > limit;

  return (
    <section className="block" id="publications">
      <SectionHeader
        title="Publications"
        action={showViewAll ? (
          <ViewAllLink
            href="/publications"
            label="View all publications"
            onClick={(e) => handleAnchorClick(e, navigate, { page: "publications-list" })}
          />
        ) : null}
      />
      {/* Same rows as /publications. The section title is the h2 here, so
          the year is an h3 and the entry title an h4. */}
      <div className="pub-groups">
        <PublicationYearGroups groups={groupPublicationsByYear(items)} yearTag="h3" titleTag="h4" />
      </div>
    </section>
  );
}

// One entry: a plain hairline-separated row (no card box). The year is
// carried by the group label beside it, so the meta row omits it.
function PublicationRow({ pub, titleTag = "h3" }) {
  const Title = titleTag;
  return (
    <article className="pub-row">
      <PubMetaRow pub={pub} />
      <Title className="pub-title">{pub.title}</Title>
      <p className="pub-authors">{renderInline(pub.authors)}</p>
      {pub.description && <p className="pub-description">{pub.description}</p>}
      <PubLinks pub={pub} />
    </article>
  );
}

function PublicationsListPage({ navigate }) {
  const [filterId, setFilterId] = React.useState("all");
  const all = getRecentPublications();
  // PUB_FILTERS and the consecutive-year grouping live in ui-helpers.js
  // (pure, shared, unit-tested without compiling JSX).
  const activeFilter = PUB_FILTERS.find((f) => f.id === filterId) || PUB_FILTERS[0];
  const groups = groupPublicationsByYear(all.filter(activeFilter.match));

  // Scroll-to-top on arrival is handled by App.navigate (fresh navigations
  // only); Back/Forward scroll comes from the app's own restoreScroll in the
  // popstate handler (history.scrollRestoration is "manual").

  const backRoute = { page: "home", section: "publications" };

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
        <h1>Publications</h1>
        <p>Peer-reviewed journal and conference papers, plus theses and reports, ordered from most recent.</p>
      </header>
      <div className="pub-filters" role="group" aria-label="Filter publications">
        {PUB_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`pub-filter${f.id === filterId ? " active" : ""}`}
            aria-pressed={f.id === filterId}
            onClick={() => setFilterId(f.id)}
          >
            {f.label} ({all.filter(f.match).length})
          </button>
        ))}
      </div>
      {groups.length === 0 ? (
        <p className="list-empty">No publications yet.</p>
      ) : (
        <PublicationYearGroups groups={groups} yearTag="h2" titleTag="h3" />
      )}
    </div>
  );
}

// Year rail + rows, shared by the homepage preview and /publications so the
// two can never drift apart. Heading levels follow the page outline.
function PublicationYearGroups({ groups, yearTag, titleTag }) {
  const Year = yearTag;
  return groups.map((g) => (
    <section className="pub-year-group" key={g.year}>
      <Year className="pub-year">{g.year}</Year>
      <div className="pub-year-items">
        {/* Identity key (titles are unique in data.js), not the list
            position: a filter click re-partitions the groups, and a
            positional key made React reuse a PublicationRow instance —
            its CiteButton's "Copied!" state and 1.8s timer — for a
            DIFFERENT publication that landed on the same index. */}
        {g.items.map((p) => (
          <PublicationRow key={p.title} pub={p} titleTag={titleTag} />
        ))}
      </div>
    </section>
  ));
}

// Cross-bundle exports only — the entry components stay module-local (their
// consumers all live in this file).
Object.assign(window, { PublicationsPreview, PublicationsListPage });

/* global React, PROFILE, SITE, Picture, HERO_IMG_SIZES, SectionHeader, renderInline, DotItems */

/* ============================================================
   EXPERIENCE
   - A short index of roles on the site grid, built like the
     publication rows: dates in the rail, then the meta line
     (organization and place, with the site's dot) and the role.
   - The full history is one click away on LinkedIn (and in the CV
     behind the header button), so nothing here repeats it.
   ============================================================ */

/* ============================================================
   ABOUT
   - Clean text-based section. No leading numbers, no scroll-based
     active highlight, no entrance animation — the content is
     simply there.
   - Sticky sidebar on desktop (portrait + "Focus areas"); stacks on mobile.
   - The portrait lives here, small, next to the biography — the hero is
     text only.
   ============================================================ */

function About() {
  const focus = ["Renewable Energy", "Battery Storage", "Grid Flexibility", "Energy Management", "Energy Markets"];

  return (
    <section className="block" id="about">
      <SectionHeader title="About" />
      <div className="about-shell">
        <aside className="about-side">
          <div className="about-portrait">
            {/* The one portrait on desktop and tablet (phones show the small
                card in the hero instead). sizes matches the server's preload
                imagesizes (both from ui-helpers.HERO_IMG_SIZES), so the
                preloaded candidate is the rendered one; eager for the same
                reason — a lazy image would leave the preload unused. */}
            <Picture
              src={SITE.heroImage}
              alt={PROFILE.name}
              width="264"
              height="264"
              natural={{ width: SITE.heroImageWidth, height: SITE.heroImageHeight }}
              sizes={HERO_IMG_SIZES}
              loading="eager"
            />
          </div>
          <div className="about-side-label">Focus areas</div>
          <div className="chip-list">
            {focus.map((f) => (
              <span className="chip" key={f}>{f}</span>
            ))}
          </div>
        </aside>
        <div className="about-stream">
          {PROFILE.about.map((p, i) => (
            <p key={i} className="about-paragraph">
              {renderInline(p)}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

function Experience() {
  const items = PROFILE.experience || [];
  if (items.length === 0) return null;
  const linkedin = PROFILE.contact.find((c) => c.id === "linkedin");
  return (
    <section className="block" id="experience">
      <SectionHeader
        title="Experience"
        action={linkedin ? (
          <a
            className="view-all"
            href={linkedin.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Full experience on LinkedIn (opens in a new tab)"
          >
            LinkedIn
          </a>
        ) : null}
      />
      <ul className="exp-list">
        {items.map((e) => (
          <li className="exp-row" key={`${e.when} ${e.role}`}>
            <span className="exp-when">{e.when}</span>
            <span className="exp-what">
              <span className="exp-meta">
                <DotItems items={[e.org, e.place]} />
              </span>
              <span className="exp-role">{e.role}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

window.About = About;
window.Experience = Experience;

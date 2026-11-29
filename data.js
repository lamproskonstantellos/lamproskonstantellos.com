/* ============================================================
   PROFILE DATA  —  single source of truth
   ------------------------------------------------------------
   Add new entries to `publications` and they will automatically
   appear on the homepage preview and on the /publications list
   page, sorted newest-first.

   Publications fields (full guide: PUBLICATIONS.md):
     - venue, year, title, authors, links       (required)
     - location, description, award, type,
       kind ("journal" / "conference" — the
       peer-reviewed filter split),
       publishedOnline (YYYY-MM-DD online-first
       date, when it precedes the issue year),
       citation (IEEE reference for the Cite
       button; auto-assembled when omitted)      (optional)

   News articles live in their own folders under news/<slug>/ as
   self-contained article.js files — see news/README.md.
   ============================================================ */

const PROFILE = {
  name: window.SITE.name,
  role: window.SITE.jobTitle,
  hero: {
    headlinePre: "Electrical & Computer Engineer focusing on",
    // Each phrase is emphasized (accent color + highlight underline) on its
    // own; the joining commas / "and" / final period stay plain ink.
    headlineHighlights: ["renewable energy", "grid flexibility", "battery storage"],
    sub: "Applied energy system modeling, techno-economic assessment, and industry-driven research for PV, wind, storage, and flexible electricity systems.",
    // Four facts in a row under the hero actions: the current role, the
    // research topic, where the experience comes from, and one recognition.
    // Keep each value to about two lines; update "Now" together with
    // site.config.js worksFor when the role changes.
    facts: [
      { label: "Now", value: "Research Associate and Doctoral Candidate, TUM" },
      { label: "Research", value: "Home energy management systems in sector-coupled buildings" },
      { label: "Previously", value: "LDK Consultants, Fraunhofer ISE" },
      { label: "Recognition", value: "3rd Best Paper Award, IEEE PESS 2025" },
    ],
  },
  about: [
    "Electrical & Computer Engineer working at the intersection of renewable energy, grid flexibility, battery storage, and energy markets. The work centers on techno-economic assessment, feasibility studies, and investment-oriented analysis for PV, wind, battery energy storage systems (BESS), and flexible electricity systems.",
    "Currently a **Research Associate and Doctoral Candidate at the Technical University of Munich (TUM)**, working on home energy management systems and flexible energy systems. Previous professional experience includes work as a Renewable Energy Consultant, spanning feasibility studies, technical due diligence, techno-economic assessments, energy system modeling, and the development of tools for PV and BESS sizing and operation.",
    "Research experience includes real-time Hardware-in-the-Loop grid simulation at TUM, BiGRU-based EV charging modeling at **Fraunhofer ISE**, and peer-reviewed work on battery storage, EV charging behavior, and Vehicle-to-Grid integration, including a **3rd Best Paper Award at IEEE PESS 2025**.",
  ],
  publications: [
    {
      // `kind: "journal"` files a peer-reviewed entry under the
      // "Journal articles" filter; without it, peer-reviewed entries
      // count as conference papers.
      kind: "journal",
      venue: "Electric Power Systems Research",
      // Listed under its issue year: vol. 265, pt. A is the April 2027 issue
      // — the year the Cite reference below, the CV, and the indexes
      // (Scopus, Scholar) carry. It went online on August 7, 2026, which
      // `publishedOnline` feeds to the JSON-LD datePublished (a future
      // "2027" there would misstate first publication) and the description
      // spells out on the page.
      year: "2027",
      publishedOnline: "2026-08-07",
      description: "Available online August 7, 2026, in vol. 265, pt. A (April 2027 issue).",
      title: "Regulation-aware BESS dispatch for PV systems under virtual net-billing in Greece",
      authors: "**Konstantellos, L.**, Vazakas, A., Koumkoudis, K., & Papadopoulos, N.-A.",
      citation: 'L. Konstantellos, A. Vazakas, K. Koumkoudis and N.-A. Papadopoulos, "Regulation-aware BESS dispatch for PV systems under virtual net-billing in Greece," Electric Power Systems Research, vol. 265, pt. A, Art. no. 113914, Apr. 2027, doi: 10.1016/j.epsr.2026.113914.',
      links: [
        { label: "ScienceDirect", href: "https://www.sciencedirect.com/science/article/pii/S0378779626012034" },
      ],
    },
    {
      kind: "conference",
      venue: "IEEE PESS",
      location: "Munich, Germany",
      year: "2025",
      title: "Integration of PV and V2G Technology in an Island Grid: A Real-Time Simulation Study of Kastellorizo",
      authors: "**Konstantellos, L.**, Mohapatra, A., Kavvathas, T., Konstantopoulos, G., & Hamacher, T.",
      award: "3rd Best Paper Award",
      citation: 'L. Konstantellos, A. Mohapatra, T. Kavvathas, G. Konstantopoulos and T. Hamacher, "Integration of PV and V2G Technology in an Island Grid: A Real-Time Simulation Study of Kastellorizo," PESS 2025; IEEE Power and Energy Student Summit, Munich, Germany, 2025, pp. 31-36, doi: 10.30420/566656006.',
      links: [
        { label: "IEEE Xplore", href: "https://ieeexplore.ieee.org/document/11443073" },
        { label: "VDE Verlag",  href: "https://www.vde-verlag.de/proceedings-en/566656006.html" },
      ],
    },
    {
      kind: "conference",
      venue: "EVS38",
      location: "Gothenburg, Sweden",
      year: "2025",
      title: "Financial Impact Analysis of Electric Vehicle Charging Behavior with RNN Model and Validation Against Real-World Data",
      authors: "**Konstantellos, L.**, Kamacı, Z., Pekmezci, D., & Köpfer, B.",
      citation: 'L. Konstantellos, Z. Kamacı, D. Pekmezci and B. Köpfer, "Financial Impact Analysis of Electric Vehicle Charging Behavior with RNN Model and Validation Against Real-World Data", presented at the 38th International Electric Vehicle Symposium and Exhibition (EVS38), Zenodo, Jun. 2025. doi: 10.5281/zenodo.15882802.',
      links: [
        { label: "Proceedings", href: "https://evs38-program.org/images/Proceedings/D%20Charging%20Infrastructure%20and%20grid%20integration/448_Financial_Impact_Analysis_of_Electric_Vehicle_Charging_Behavior_with_RNN_Model_and_Validation_Against_Real_World_Data.pdf" },
        { label: "Zenodo",      href: "https://zenodo.org/records/15882802" },
      ],
    },
    {
      // `type` marks non-peer-reviewed work (thesis / report) so the card shows
      // a distinguishing tag and it reads apart from the conference papers.
      type: "Master's Thesis",
      venue: "University of Patras",
      location: "Patras, Greece",
      year: "2025",
      title: "Integration of Photovoltaic Power and Vehicle-to-Grid Technology in Electric Power Systems of Non-Interconnected Islands: A Case Study of Kastellorizo",
      authors: "**Konstantellos, L.**",
      // Sole-author IEEE thesis form, matching the visible author line above
      // (supervisors are credited in the thesis itself, not as citation
      // authors) — the previous three-name citation contradicted the card.
      citation: 'L. Konstantellos, "Integration of Photovoltaic Power and Vehicle-to-Grid Technology in Electric Power Systems of Non-Interconnected Islands: A Case Study of Kastellorizo", M.S. thesis, University of Patras, Patras, Greece, 2025. doi: 10.5281/zenodo.14871102.',
      links: [
        { label: "Nemertes", href: "https://hdl.handle.net/10889/28931" },
        { label: "Zenodo",   href: "https://zenodo.org/records/14871102" },
      ],
    },
    {
      type: "Internship Report",
      venue: "Technical University of Munich",
      location: "Munich, Germany",
      year: "2023",
      title: "Novel Optimization Model Applied for Decarbonization Scenarios of Non-Interconnected Mediterranean Islands: A Kastellorizo Case Study",
      authors: "**Konstantellos, L.**",
      citation: 'L. Konstantellos, "Novel Optimization Model Applied for Decarbonization Scenarios of Non-Interconnected Mediterranean Islands: A Kastellorizo Case Study", Technical University of Munich, Munich, Germany, 2023. doi: 10.5281/zenodo.13936256.',
      links: [
        { label: "Zenodo", href: "https://zenodo.org/records/13936256" },
      ],
    },
  ],
  contact: [
    { id: "linkedin",     label: "LinkedIn",       href: "https://www.linkedin.com/in/lampros-konstantellos/" },
    { id: "scholar",      label: "Google Scholar", href: "https://scholar.google.com/citations?user=In1MHMwAAAAJ&hl=en" },
    { id: "ieee",         label: "IEEE Xplore",    href: "https://ieeexplore.ieee.org/author/975219948451552" },
    { id: "orcid",        label: "ORCID",          href: "https://orcid.org/0009-0006-9424-2087" },
    { id: "zenodo",       label: "Zenodo",         href: "https://zenodo.org/search?page=1&size=20&q=Lampros+Konstantellos" },
    { id: "researchgate", label: "ResearchGate",   href: "https://www.researchgate.net/profile/Lampros-Konstantellos" },
    { id: "scopus",       label: "Scopus",         href: "https://www.scopus.com/authid/detail.uri?authorId=60778137200" },
    { id: "github",       label: "GitHub",         href: "https://github.com/lamproskonstantellos" },
    { id: "email",        label: "Email",          href: `mailto:${window.SITE.email}` },
  ],
  // Experience on the home page: a short index of roles, newest first, taken
  // from the CV. Each row has the dates (the rail), the organization and the
  // place (the meta line, place as "City, Country" like everywhere on the
  // site) and the role. No descriptions: the full history lives in the CV and
  // on LinkedIn (the section links to it). Keep it to about five roles.
  experience: [
    { when: "Sep 2026 – Present",  role: "Research Associate and Doctoral Candidate",   org: "Technical University of Munich", place: "Munich, Germany" },
    { when: "May 2025 – Aug 2026", role: "Renewable Energy Consultant",                 org: "LDK Consultants",                place: "Athens, Greece" },
    { when: "Oct 2024 – Jan 2025", role: "Project Intern, EV Charging Systems Analysis", org: "Fraunhofer ISE",                 place: "Freiburg, Germany" },
    { when: "Mar 2024 – Feb 2025", role: "Master's Thesis Researcher",                  org: "Technical University of Munich", place: "Munich, Germany" },
    { when: "Sep 2022 – Dec 2025", role: "Research Assistant",                          org: "University of Patras",           place: "Patras, Greece" },
  ],
  // The Contact section shows the cards above in two labelled groups: the
  // direct ways to reach me first, then the research profiles. 3 + 6 cards
  // fill the three-column grid with no gaps. An id missing here still shows,
  // at the end of the last group.
  contactGroups: [
    { label: "Direct",            ids: ["email", "linkedin", "github"] },
    { label: "Research profiles", ids: ["scholar", "orcid", "scopus", "ieee", "researchgate", "zenodo"] },
  ],
};

/* ---- Display caps for homepage previews ---- */
const LIMITS = {
  newsPreview: 3,
  publicationsPreview: 3,
};

/* ---- Selectors (auto-sorted, newest first) ---- */
function sortedNews() {
  const items = window.NEWS_ARTICLES || [];
  return [...items].sort(window.compareByDateDesc);
}

function sortedPublications() {
  return [...PROFILE.publications].sort((a, b) => Number(b.year) - Number(a.year));
}

function getRecentNews(limit) {
  const items = sortedNews();
  return typeof limit === "number" ? items.slice(0, limit) : items;
}

function getRecentPublications(limit) {
  const items = sortedPublications();
  return typeof limit === "number" ? items.slice(0, limit) : items;
}

function getArticle(slug) {
  const items = window.NEWS_ARTICLES || [];
  return items.find((n) => n.slug === slug);
}

function defineArticle(article) {
  // Validation rules live in article-schema.js (loaded before this file) so
  // the browser and the server enforce exactly the same schema.
  window.validateArticle(article);
  (window.NEWS_ARTICLES = window.NEWS_ARTICLES || []).push(article);
}

window.defineArticle = defineArticle;

Object.assign(window, {
  PROFILE,
  LIMITS,
  getRecentNews,
  getRecentPublications,
  getArticle,
  defineArticle,
});

# CLAUDE.md

Guidance for coding agents working on lamproskonstantellos.com, the personal
site of Lampros Konstantellos. Read this first, then the documents it points
to. When a convention or a field changes, update this file and the document
that owns it in the same commit.

## Where things are documented

- `README.md`: stack, commands, tests, and **Design conventions** (type scale,
  side gutter, grid, lists, interaction states, meta lines and dates,
  headings, emphasis, navigation, contact). These are binding.
- `news/README.md`: how to add an article, every field, photos, SEO.
- `PUBLICATIONS.md`: how to add a publication, every field, where it renders.
- `data.js` and `site.config.js`: the only sources of facts about the owner,
  together with the CV PDF (`lampros-konstantellos-cv.pdf`). Never invent
  facts. Mark any wording you propose that is not taken from these sources.

## Commands

```bash
npm ci
npm run build                   # images + JSX, needed before tests
npm test                        # node:test suite, incl. golden files and e2e
UPDATE_GOLDEN=1 npm test        # refresh test/golden after a deliberate change
PORT=4173 npm start             # local preview server
```

After `UPDATE_GOLDEN=1`, read the golden diff and make sure it shows only the
change you intended.

## Identity the site aims for

Academic, business and modern at once: researcher, engineer and
energy-industry professional. Clean typography, neutral colors, plenty of
white space, substance, methods and results. Confident, never
self-promotional or marketing-like. No heavy graphics, no animations. A
professor at ETH Zürich, a researcher at Fraunhofer and a manager at Siemens
or McKinsey should all take it seriously.

## Design rules (settled, do not reopen)

- Inter and the existing color tokens stay. Every font size is one of the
  six tokens in `:root` (a test fails otherwise). Reading text is 17px.
- Running text is left-aligned, no automatic hyphenation.
- Buttons: 44px primary, 40px secondary (View all, Back, CV, share), 8px
  corners. Pills only for filters and tags. The CV button says "CV".
- One side gutter (`--gutter`) for header, page and footer. The phone header
  must keep equal left and right gaps with no sideways scroll (e2e test).
- One grid (`--rail`, `--rail-gap`) for two-column content: About,
  Experience, and the year groups of publications and news.
- Lists are rows, the same on every page: a publication is a row beside its
  year, an article is a row with a thumbnail. Cards only where the whole box
  is one control (Contact). 16px gap between cards.
- Nothing moves on hover or press. Follow the recipe table in README.md.
- Emphasis is weight or color, never a highlighter band.
- Meta lines use the one dot separator. Dates come from `date`, written
  "November 13, 2026". There is no `dateLabel` field.
- Only section headings (h2) carry the accent line, never page titles.
- Home page stays one page. Hero is text only: headline, two actions, four
  facts in a row. The portrait is the small square in the About sidebar.
- Article page: full container width, date and location above the title,
  share row at the end, More news below.
- Focus areas are flat tags, not links.

## Decisions already taken

- Declined: Email and LinkedIn as large contact cards, a role line above the
  headline, the name in Greek shown on the page, the name in photo captions.
- The section stays "News" (not "Insights").
- Experience is a compact list on the home page: five roles from the CV,
  built like the publication rows (dates in the rail, organization and place
  on the meta line, role below), full history on LinkedIn
  (`PROFILE.experience`). The "Selected
  work" design (projects with method and result) was not used, because on the
  home page it would repeat Publications and News. Do not add descriptions to
  the rows.

## Writing

- Site copy is American English ("program", "modeling", "behavior"). Proper
  names keep their own spelling. Titles are written one way: "Research
  Associate and Doctoral Candidate", "3rd Best Paper Award". A test in
  `test/consistency.test.js` guards both (README "Writing").
- In any text you write (site copy, docs, commit messages, PR text): no em
  dashes, no semicolons, no middle dots. Plain, natural wording, nothing that
  reads as marketing or AI-generated.

## Git and GitHub

- Commit identity comes from `.claude/settings.json` (author and committer:
  Lampros Konstantellos, noreply address). Do not pass `--author` or change
  `git config`. Check with `git log -1 --format='%an <%ae> | %cn <%ce>'`.
- Conventional-commit subjects: `feat(...)`, `fix(...)`, `style(...)`,
  `docs(...)`, `chore(...)`, `refactor(...)`. The message ends at the last
  meaningful line: no trailers, no Co-Authored-By, no session links, no
  mention of an AI assistant.
- Branches: `feature/<topic>`, `fix/<topic>`, `chore/<topic>`, `docs/<topic>`. Never `claude/`, no
  random suffixes. Use a branch the owner names, otherwise ask first.
- Multi-phase work: one local commit per phase with `npm test` passing, then
  one push and one PR.
- Before any push, PR, issue or comment: show the exact text (and the commit
  author and committer) and wait for an explicit OK. Show screenshots of a
  visual change before asking to push.
- PR and issue text in the first person, as the repo owner, without
  attribution footers.

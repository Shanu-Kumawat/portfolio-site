# Shanu Kumawat’s portfolio

[shanukumawat.com](https://shanukumawat.com/) is a static Astro site. Astro generates HTML at build time. The client uses native navigation, local fonts and plain JavaScript; the portfolio, evidence links and contact address are readable with scripting disabled.

## Local development

Use Node 24, npm and Python 3. Building the downloadable résumé requires Playwright’s Chromium headless shell. The test suite also requires Poppler utilities (`pdfinfo`, `pdffonts`, `pdftotext`; `poppler-utils` on Ubuntu). Run commands from the repository root.

```sh
npm ci
npx playwright install --only-shell chromium
npm run dev
```

`npm run build` (also `npm run stage`) produces and checks `dist/`. `npm run preview` builds once and serves that directory at <http://127.0.0.1:4174/>. Use this for release review. Astro’s development server has different routing and script behavior. Rebuild after editing.

## What goes where

- `src/pages/index.astro` owns the cover, project list, log and contact. `src/components/` renders shared navigation, the footer and project rows, and applies theme and pause preferences before styles load.
- `src/data/projects.mjs` holds public project information, featured and compact ordering, HTTPS evidence and dated log entries. Check authorship and merge dates before revising the log. Use stable commit links for implementation claims. `studySlug` preserves the homepage `#overview` anchor alongside `/work/quickshell-overview/`.
- `src/data/studies.mjs` holds the case studies and explicit reading order. Each key must match a project. Each section names a source on that project and may cite additional evidence. `src/pages/work/[id].astro` builds the routes and the next-study links. `src/layouts/Publication.astro` provides the reading layout.
- `src/components/ProjectFigure.astro` contains diagrams and captioned images. Keep interactions usable with a keyboard and scripting disabled. Review visible text in every image, strip metadata, export only the relevant region to `public/media/`, specify its intrinsic dimensions and add the filename to the build inventory. Keep original captures outside the repository.
- `src/pages/sitemap.xml.js` lists the homepage, personal pages, colophon, studies, log and writing. `src/pages/404.astro` uses root-relative assets to support missing nested paths. `public/about.html` forwards old links to `/colophon/` with an immediate HTML refresh and an ordinary fallback link.
- `public/` is copied verbatim. It contains styles, scripts, fonts and licenses, static artwork, crawler directives and the Pages domain. Keep the reviewed file inventory in `scripts/validate.mjs` current when adding assets or pages.
- `DESIGN.md` documents the composition and typography. `public/print.css` prints a condensed project portfolio.

### Writing and the engineering log

1. Start with a private engineering record. Verify the change against the implementation, review and test output. Record who reported, authored, assisted, reviewed and merged it. Separate exploratory probes from committed coverage, and a merge from a release. Omit unsupported claims.
2. Choose the smallest useful update. A dated event with public evidence belongs in `log` in `src/data/projects.mjs`; use `YYYY-MM` when the day is unknown, or `YYYY-MM-DD`. Keep newest months first and review the homepage selection separately. A changed design decision belongs in a study. A reproducible lesson can become an article. Review résumé claims and media independently. Nothing imports private records automatically.
3. Write trusted Markdown outside the checkout. Use the frontmatter below, a provisional date no later than today (UTC), `##` sections, fenced code with a language, and links to primary evidence near each claim. Use a project key from `readingOrder`. The optional `event` is the evidence key for the relevant log row, independent of publication date. Include a readable explanation for each figure. For two-state comparisons, follow the existing `<figure class="comparison">` examples: put only controls inside the fieldset. RSS omits controls and retains both captioned tables, as does print.

```yaml
---
title: "A descriptive headline"
description: "What the reader will learn."
project: rent-khata
event: store
published: "2026-12-31"
status: draft
---
```

4. Run `npm run draft -- /absolute/path/to/article.md`. This renders a separate temporary copy and serves the reading page at <http://127.0.0.1:4177/> with scripting disabled. Use a private machine, keep the port local and stop with Ctrl+C. The copy includes dependencies and temporary build caches; remove any leftover `writing-…` directory from the OS temporary directory after a hard interruption. Only the reading page and public assets are served. Site navigation is available in the full build.
5. After editorial review, transfer only the public text to `src/content/writing/<slug>.md`, set `status: published` and confirm the intended publication date before release. Add the lowercase hyphenated slug to `src/data/releases.mjs`. Keep it permanent: `/writing/<slug>/` is the canonical URL and feed GUID. For a later substantive edit, preserve `published` and add `revised: "YYYY-MM-DD"` with a later date. Preserve linked section anchors.
6. Run `npm test` and `npm run preview`. Inspect `/writing/`, the article, related study, `/log/`, `/rss.xml`, `/sitemap.xml` and `/writing/<slug>/cover.jpg`. The build creates social images locally for both articles and studies. Check code wrapping, print text, both themes and the sanitized feed in a reader. Review public files and commit locally. Pushing and deploying each require separate approval.

Publication dates are UTC calendar days. A future-dated, reviewed entry is omitted from the generated site, feed, sitemap, social images and related links until a build on or after its date. Rebuild and verify before a manual release; there is no automatic midnight deployment. The source is visible to anyone with repository access regardless of the date, so keep confidential or embargoed material outside Git. The isolated draft check builds both sides of a simulated date boundary. Future revision dates are rejected because the older text would otherwise be overwritten early.

### Personal pages and résumé

`src/pages/about.astro` is the personal biography. Date the equipment snapshot in `src/pages/uses.astro` when it changes. Keep `src/data/profile.mjs` current, including graduation status, roles, evidence and the résumé revision date. Check the visible résumé and both paper formats before release.

`scripts/resume.mjs` prints the generated `/resume/` HTML offline with locally intercepted requests, sets metadata and writes `dist/resume.pdf`. The print stylesheet uses two static Latin weights of Inter from `@fontsource/inter` 6.0.2 under the bundled OFL. `npm run dev` builds once before starting Astro and serves the last generated PDF. Run `npm run build` again after changing the résumé. The PDF is a build artifact and should stay out of Git.

`scripts/check-pdf.mjs` verifies tagged output, author, pagination, Unicode font maps, link targets and the extracted order of the structured entries. These checks approximate common parser requirements. Inspect the PDF visually as well.

### Artwork

`public/surface.js` draws a folded ring as a WebGL 2 triangle strip. The cover and contact area share one canvas, with drawing suspended between them. Slow frames reduce resolution and stable frames allow it to recover. Touch screens wake the renderer on interaction. Reduced motion stops automatic drawing. The workbench renders on demand. Data saver and missing WebGL use static artwork.

`G` switches between ink and wireframe on artwork pages. `I` changes theme. Disable letter shortcuts in the colophon. Preferences use local storage when available. A paused or reduced-motion homepage defers WebGL initialization until motion is enabled.

## Quality checks

On a supported Linux distribution, Playwright can install browser libraries with `--with-deps` (requires appropriate permissions).

```sh
npx playwright install --with-deps --only-shell chromium firefox webkit
npm test
```

The build checks the public file inventory, evidence references, log order, local links, anchors, sitemap, contact markup and draft markers. Playwright serves `dist/` on loopback port 4173. The browser suite covers layout, navigation, preferences, script-free access and fallbacks. Chromium also checks axe, cover snapshots and software WebGL. For intentional screenshot changes, inspect the failure images in `test-results/` before running `npx playwright test tests/site.spec.js --project=chromium --update-snapshots` on Linux.

Before a release, compare full-page renders in dark and light at 320, 390, 844 landscape, 1024 and 1440 CSS pixels. Review live motion separately. Check focus order, direct links, external evidence, print to A4 and Letter, text extraction, nested 404s, and three comparable mobile Lighthouse runs. Software rendering and lab timing cannot establish physical GPU performance or field interaction latency.

## Privacy, release and rollback

Keep research, draft text, raw captures and editorial feedback outside the repository. Files tracked in Git can become public even if the build excludes them. Transfer reviewed public material only. Inspect **every outgoing commit**, including deleted files, as well as the build artifact. Never merge a branch containing private records into a release or push all branches.

CI checks pull requests and pushes to `main`. Publishing requires an explicitly approved manual workflow dispatch on `main` with `publish` checked. The artifact is the tested `dist/` directory. Never dispatch the workflow to test a build. Confirm the commit and review the workflow on the remote before release.

To roll back locally, use a separate worktree at the last approved revision, install its locked dependencies and follow that revision’s build instructions. The pre-migration public revision `6b0d84b` uses `npm run stage` and `_site/`. To restore an earlier release, review the changes and keep the manual deployment gate intact. Obtain approval before pushing or publishing. Verify HTTPS, HTML, canonical paths and assets after CDN caches refresh.

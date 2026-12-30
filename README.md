# Shanu Kumawat’s portfolio

[shanukumawat.com](https://shanukumawat.com/) is a static site. HTML contains the project evidence, engineering log and contact information. CSS supplies the layout, themes, print résumé and still artwork. JavaScript progressively enhances that content. The browser loads no third-party runtime, fonts or analytics from the repository.

## Preview and test

Use Node 22, npm and Python 3. On Linux, Playwright’s `--with-deps` option needs a supported distribution and permission to install browser libraries.

```sh
npm ci
npx playwright install --with-deps --only-shell chromium firefox webkit
npm test
python3 -m http.server 8000 --bind 127.0.0.1 --directory _site
```

Open `http://127.0.0.1:8000/`. `npm run stage` recreates `_site/` from the allowlist in `scripts/stage.mjs`. Rerun it after editing sources. The staging check catches missing local HTML and CSS references and broken fragment links. Add new public files to the allowlist and indexable pages to `sitemap.xml`. Keep the canonical URLs, social previews, sitemap, robots and CNAME consistent.

Playwright serves the staged site on port 4173. Chromium, Firefox and WebKit exercise layout, keyboard navigation, history, preferences and fallbacks. Chromium also runs axe, screenshot comparisons and WebGL recovery tests. The Linux screenshots capture the still hero in desktop dark and mobile light mode. Inspect `test-results/` before intentionally updating them:

```sh
npm run stage
npx playwright test tests/site.spec.js --project=chromium --update-snapshots
git diff --stat
```

For release checks, follow outbound evidence links manually, open a missing path on Pages, print to A4 and Letter, and check keyboard focus, screen-reader announcements and touch scrolling on physical devices. Run mobile Lighthouse against the local preview with other tests stopped. Browser emulation and software rendering cannot measure real GPU throughput or field interaction latency.

## Artwork and controls

- `surface.js` samples a folded ring with a WebGL 2 triangle strip. The hero and contact area share one canvas. An intersection observer suspends drawing between them. Sustained slow frames reduce the drawing buffer; stable frames gradually restore it.
- Touch screens begin with a still and activate WebGL on interaction. Data saver and missing WebGL use CSS images. Reduced motion stops automatic drawing. The About page renders individual samples on demand.
- `G` switches between ink and wireframe. `I` changes theme. Disable letter shortcuts on [About this site](https://shanukumawat.com/about.html). Theme, motion and shortcut choices use local storage when available.
- `fold.webp` and `fold-small.webp` are the large and mobile stills. `wire.webp` is the static grid. `cover.jpg` is the 1200 × 630 social preview. Keep these aligned with the shader if its geometry changes.
- `base.css` contains focus and log styles, `style.css` the main layout and motion, `pages.css` the About and error pages, and `print.css` the résumé. Font licenses ship alongside their WOFF2 files.

## Publishing

Pull requests run checks. On `main`, GitHub Actions uploads the tested `_site/` directory and deploys that artifact through GitHub Pages. The 404 page uses root-relative assets so nested missing paths work. To roll back, revert the release changes on `main` and let the same checks and deployment run. Verify the HTTPS redirect and live HTML after any CDN cache expires.

---
name: Shanu Kumawat
description: Computational brutalism, printed typography and a single folded surface.
colors:
  background: "#0a0a0a"
  primary: "#f5f2e9"
  body: "#c2c0b9"
  muted: "#a6a59e"
  rule: "#33332f"
  light-background: "#f5f5f5"
  light-primary: "#131311"
typography:
  display:
    fontFamily: Anton
    fontWeight: 400
    letterSpacing: "-0.025em"
  body:
    fontFamily: Inter
    fontSize: 16px
    lineHeight: 1.65
  metadata:
    fontFamily: JetBrains Mono
    fontSize: 12px
    lineHeight: 1.5
---

## Overview

The cover pairs a dense nameplate with a folded, dithered ring. Preserve its cropping, negative space and change from one line to two in portrait. Reuse the same surface for the contact area. The colophon can explain it. Editorial pages give that space to evidence.

## Colors

Use the `style.css` custom properties for both themes. Use `--fg` for headings and actions, `--fg-body` for prose, `--fg-muted` for labels and `--line` for one-pixel separators. Keep native focus and forced-color visibility. Retain meaningful colors in real application screenshots.

## Typography

Reserve uppercase Anton for large titles and major section headings. Use sentence case Inter for descriptions and reading, JetBrains Mono for short labels, dates, code and navigation. Wrap long identifiers. Keep body lines around 64 characters.

## Layout

Use the existing container (1500px maximum) and `--edge` gutter. The work spread pairs a 31% left column with a 7% gap. On narrow screens put the left column first in document order. Avoid sticky elements in short viewports. Preserve native anchor navigation.

## Components

Project rows have a heading, one short description, technology labels and evidence links. Internal reading links use → and external evidence uses ↗. Status text has no link affordance. Case studies use ruled sections, worked examples, source links and a clear return to the originating row.

Writing uses the same ruled grid. Anton sets the title and section headings. The left column holds the byline, dates and native section links; the right carries the argument in Inter at a measure of roughly 65 characters. On small screens the outline precedes the text. JetBrains Mono keeps code distinct, with grayscale syntax highlighting and wrapped lines. Print removes the outline and filters so code remains selectable. The 1200 × 630 social image uses the article title and site signature.

Keep the byline in flow. The numbered outline can stick independently when it fits with breathing room above and below, and must release at the end of the article. The active section has a short vertical stroke, stronger underline and `aria-current="location"`. Scroll tracking never moves focus or edits history. Without scripting the outline remains a plain list of links. A short note can omit it entirely.

The log groups events by month. The left column leads to project context; individual rows lead directly to evidence. Date precision reflects the source. Keep the homepage selection short and preserve its `#log` anchor.

Use one native anchor for the project title and reading action. Set the action in sentence-case Inter; keep source links in smaller monospaced type. Allow the action to move to its own line. Preserve the same keyboard stop at every width.

Lead with four featured projects, then tighten spacing for smaller projects. Use the publication grid for reading, with full-width figures when scale matters. Preserve color inside application captures. Label diagrams as illustrations, keep explanations in text and prefer native controls for comparing states. The contribution index uses dated anchor links, so individual changes can be cited directly.

Shared navigation scrolls away with the page. The mark returns home. Reading pages have a separate contextual return link. Pair About and Résumé above Engineering log and GitHub in Selected Work; align the group with the project meter. The contact address sits on the returning surface. Keep copying feedback outside the button and reserve space for it. Label the compact homepage printout “Print portfolio”.

Close each page with the geometric mark and stacked name. The directory uses ruled rows on wide displays and groups Explore, Profile and Elsewhere into columns on smaller screens. Place a direct email link below the signature on internal pages. The homepage already provides this address above the directory.

Set directory links in medium Inter, sentence case, with monospaced uppercase group labels. Keep the signature and destinations aligned across the three rules and preserve 44px link targets.

Reserve continuous pointer response for the sculpture. On a fresh visit, let display type rise through a cut. Draw major rules from the content column at 38% where the grid supports it, or from the left on narrow screens. Repeated editorial sections extend an existing short rule. Keep the final line at its resting contrast throughout, with no flash or fade. Selected Work rows strengthen their rule on hover and keyboard focus. Give figures one subject-specific gesture, such as drawing the shared edge of the mesh. Never change a diagram selection during an entrance. Leave article bodies, code and résumé content still.

Order the desktop links Work, About, Writing, Log, Contact. Let Contact and the homepage footer share a viewport, with the footer’s Back to top link in the final row. Keep each external footer label and its arrow together. Allow natural scrolling on short screens and when text is enlarged.

Settle entrances before paint on direct fragments, reload, history traversal and repeat visits within the tab. Session storage is optional. Observe only selected groups, once; never hide content pending intersection. A fragment jump, saved pause or reduced motion ends the sequence. Keep native document navigation and browser focus restoration.

Keep Work and Contact visible at small widths. A native disclosure exposes the other destinations without scripting. Personal pages pair a large left-aligned heading with an introduction in Inter. The web résumé uses the same ruled grid, with dates subordinate to roles. Print the résumé as a single column in static Inter, with text contacts, selectable sections and linked evidence.

## Do's and Don'ts

Keep controls keyboard accessible, links distinguishable and reading pages usable without JavaScript. Respect reduced motion and pause. Reserve the opening choreography for the homepage. Avoid extra sculptures, gradient decoration, card grids, scroll interception and decorative badges. Check both themes, 320px reflow, landscape and print before changing typography.

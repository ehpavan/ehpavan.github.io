# ehpavan.github.io

Personal site for **Pavan (eh_pavan)** — security research, write-ups, and open-source tools.

The site is plain HTML, CSS and JavaScript. There is no framework and no runtime dependency. A small Node build step turns markdown into real, pre-rendered post pages with clean URLs.

## Design

- **Concept:** an editorial security blog crossed with a terminal, not a template.
- **Palette:** ink `#0A0A0B`, paper `#F1ECE2`, signal ember `#FF5A36`, acid `#D7FF5F`.
- **Type:** Fraunces (display), Space Grotesk (body), JetBrains Mono (labels and code).
- **Favicon:** the hooded-avatar mark from the original profile is used as the favicon only. It is not displayed in the page UI. `assets/img/logo-512.png` is the master copy for regenerating the favicon sizes.
- **Modes:** ink (default) and paper, persisted in `localStorage`.
- **Interaction:** ⌘K / Ctrl+K command palette, filterable writing index, reading progress, sticky table of contents, code copy, mobile navigation, and a Motion toggle.
- **Motion:** staggered reveals, a terminal red flash and scanline, header shrink, hero parallax, section line draws, and work-row underline draws. A header Motion toggle (default on) turns all motion off and remembers the choice.

## Structure

```
content/posts/      Markdown posts with front matter (the source of truth)
assets/css/         site.css — design system and all page styles
assets/js/          site.js — theme, command palette, filters, progress, etc.
assets/blog/        Images used inside posts
assets/img/         Favicons, OG image and the favicon source
assets/data/        Generated search index
src/og-card.html    Source for the 1200×630 OG image
blogs/              Generated post pages and blog index
projects/           Generated work page
about/              Generated about page
build.mjs           Static site generator
new-post.mjs        Creates a new markdown post with front matter
serve.mjs           Local static server with the designed 404
.github/workflows/build.yml   Rebuilds and commits generated pages on push
```

## Commands

```bash
npm install        # install the one build dependency (marked)
npm run build      # regenerate every page, feed and the search index
npm run serve      # serve at http://localhost:8080 (custom 404 included)
npm run new -- "My next write-up"   # scaffold content/posts/my-next-write-up.md
```

Always run `npm run build` before committing. The generated `blogs/`, `projects/`, `about/`, `index.html`, `404.html`, `sitemap.xml`, `rss.xml` and `assets/data/search.json` are what GitHub Pages serves.

## Writing a post

1. Run `npm run new -- "Title of the post"`.
2. Edit `content/posts/<slug>.md`. The front matter controls the URL, title, date, category, tags and excerpt. Add `shortTitle` if you want a shorter label in the homepage strip.
3. Put images in `assets/blog/` and reference them as `/assets/blog/name.png`.
4. Run `npm run build` and check `http://localhost:8080/blogs/<slug>/` locally.
5. Commit and push. The GitHub Action rebuilds and commits the generated pages.

### Headings and the table of contents

- Do **not** put a `#` title in the body. The title comes from front matter.
- Use `##` for main sections: `## The Story`, `## Connecting the Dots`, `## The Bypass`, `## The Report`.
- Use `###` for subsections inside a section: `### Proof of Concept`, `### Evidence`.
- Every `##` and `###` heading is picked up automatically by the table of contents. `###` entries are indented under `##` entries.
- The table of contents, meta tags, RSS entry, search index and canonical URL are generated.

### What updates automatically

The newest post by `date` becomes the home “latest post” card and the signal-strip label. The blog index list, post page, sitemap, RSS and search index also update. Set `featured: true` on a post if you want it to be the large card on `/blogs/`; otherwise the previous featured post stays. Set `shortTitle` if the full title is too long for the homepage strip.

If you add a post and only push the markdown, the GitHub Action handles the build. If you build locally, commit the generated files yourself.

## Automatic rebuilds

`.github/workflows/build.yml` runs when `content/posts/`, `build.mjs`, the package files or the CSS/JS change. It runs `npm ci && npm run build`, then commits the generated pages back to `main` with a `Build site [skip ci]` message.

This assumes GitHub Pages is serving the repository root (the current setup). If you switch Pages to “GitHub Actions” deployment, replace the commit step with a Pages deploy step.

If the Action cannot push, enable **Settings → Actions → General → Workflow permissions → Read and write permissions**.

## Replacing the old site

This version replaces the old `.md?file=` blog reader. See `MIGRATION.md` for the exact files to delete and keep before uploading.

## OG image

`assets/img/og.png` is a 1200×630 screenshot of `src/og-card.html`. To regenerate it, serve the site locally, open `/src/og-card.html` at 1200×630 and screenshot it. The page uses the same fonts and colors as the site. It deliberately uses a text wordmark, not the favicon avatar.

## Deploying

This repository is the `ehpavan.github.io` user site, so GitHub Pages serves the repository root.

```bash
npm run build
git add .
git commit -m "Redesign site and rebuild write-ups"
git push
```

The GitHub Action commits the generated files back to `main`; Pages serves the branch root. You can also build manually and commit the output yourself.

## Legacy links

Old URLs like `/blogs/blog.html?file=...md` and direct `.md` links are redirected to the new clean URLs by `blogs/blog.html` and `404.html`.

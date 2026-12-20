# Meetup Notes

Notes taken at meetups and conferences, published at https://meetups.vcz.fr. Astro 7, static output, built with npm
(`npm run build` → `dist/`, `npm run dev`, `npm run preview`, `npm run check`) and hosted on Cloudflare Pages (build
command `npm run build`, output `dist`, build system v3). Ported from Jekyll 4: URLs, anchors, feed and JSON outputs
were kept identical to the Jekyll site.

## Working agreement

- **Git:** never commit, push or stage. The owner commits himself.
- **Assessments** ("assess", "suggest", "analyze", "what remains"): reply with a numbered, ranked list, each item with
  its impact or lines saved and what it costs, then a short pick. Change no code until items are chosen. Number items
  so they can be picked by number, and keep the numbering unambiguous within a reply.
- **Less code is the default, not a dogma.** Prefer deleting code and using what the platform or Astro already
  provides. Bend the rule when extra code buys a clearly better outcome (legibility, accessibility, stable URLs), and
  say so.
- **Native over custom:** browser UI and behaviour win over site-specific replacements. Browser features such as find
  (⌘+F) must keep working, so never virtualise lists or hide text from the DOM.
- **No custom build scripts or integrations** when Astro or Vite can do the job natively.
- **Preserve, then simplify:** when porting or refactoring, first reproduce the existing output exactly (markup and
  visuals, byte for byte where possible) and prove it by comparing builds; simplify only in a separate, agreed pass.
- **Preferences can change mid-way.** When a request reverses an earlier choice, follow it and point out what the
  earlier choice was protecting.
- **The notes are the owner's writing.** Don't reword them. Change Markdown syntax only where rendering requires it,
  and list every content file touched.

## Reading and browser support

- Legibility comes first: one comfortable column, system fonts, high contrast, light and dark themes, readable on a
  phone. Code blocks and tables scroll horizontally instead of overflowing.
- **Baseline widely available** by default. A newly available feature needs a fallback or the owner's approval.

## Layout

| Path | What it holds |
|---|---|
| `src/content/posts/YYYY/MM/YYYY-MM-DD-slug.md` | Notes: `title`, `categories` (e.g. `["meetups/best-bdx"]`). Date and slug come from the filename |
| `src/content/groups/<id>.md` | Meetup groups: `collection` (matches the posts' `categories`), `human-name`, optional intro text |
| `src/content.config.ts` | Collections. Post ids keep the raw path (no slugify) so the filename can be parsed |
| `src/lib/posts.ts` | Post URL, date, plain text, word count and reading time (170 wpm), date formats |
| `src/lib/kramdown-ial.mjs` | Sätteri mdast plugin for kramdown's `{:rel="nofollow"}` after links and images |
| `src/layouts/Base.astro` | The only layout: `<head>` (SEO, canonical, feed link, JSON-LD), header |
| `src/pages/` | Home (renders `README.md`), `[...post].astro`, `meetups/`, `search.astro`, `404.astro` |
| `src/pages/*.ts` | `feed.xml` (Atom), `content.json` (search index), `stats.json`, `sitemap.xml` |
| `src/components/Toc*.astro` | Table of contents nested from the rendered headings |
| `src/styles/global.css` | All site CSS, plus Shiki's dark-theme switch |
| `public/assets/js/` | `search.js` and vendored Fuse.js, served as-is |
| `public/assets/global/`, `public/assets/slides/` | Post images and slide files, linked from posts by absolute path |

## Pitfalls

- **URLs are frozen.** A post's URL is `/<categories>/<yyyy>/<mm>/<dd>/<slug>.html`, built from its filename and
  `categories`. Renaming a file or changing its categories changes the URL, and there are no redirects.
  `build.format: 'preserve'` produces the Jekyll file layout (`meetups/index.html`, `meetups/<group>.html`).
  Cloudflare redirects `/page.html` to `/page`.
- **Feed ids:** Atom entry ids are the post URL without `.html`, as jekyll-feed made them. Changing them makes feed
  readers show every entry as unread again.
- **kramdown leftovers in posts:**
  - `{:rel="nofollow"}` is handled by `src/lib/kramdown-ial.mjs`. Links without it get no `nofollow`, on purpose.
  - Definition lists (`: definition`) are enabled in `astro.config.mjs`.
  - Liquid does not run: link other posts by root-relative URL, not `{% post_url %}`.
- **Astro 7's Markdown processor is Sätteri,** not unified: remark/rehype plugins don't apply, plugins use Sätteri's
  `defineMdastPlugin` / `defineHastPlugin` API.
- **CommonMark is stricter than kramdown:** a sub-list under `1.` needs 3 spaces of indent, tables need a `|---|` row,
  a line starting with `2019.` becomes a list, and switching between `-` and `*` starts a new list.
- **Heading ids** (github-slugger) matched kramdown's on every existing post. External deep links depend on them.
- **Markdown cache:** Astro caches rendered Markdown. After changing `src/lib/kramdown-ial.mjs`, delete `.astro` and
  `node_modules/.astro` before building.
- **Search:** `public/assets/js/search.js` loads as a module, not bundled, and imports the vendored
  `public/assets/js/fuse.min.js`. Fuse is deliberately not an npm dependency. Since 7.5.0 Fuse ships no UMD build:
  upgrade by copying `dist/fuse.min.mjs` from the npm package over `fuse.min.js`. `content.json`, which it reads, is
  shaped like the Jekyll version, as is `stats.json`; keep both shapes stable.
- **Node:** `mise.toml` pins 22.23.4, the default Node of Cloudflare's build image v3. Cloudflare doesn't read
  `mise.toml` (only `.nvmrc`, `.node-version` or `NODE_VERSION`), so production follows v3's rolling default. Astro 7
  needs Node 22.23.4 or later: there is no headroom.
- **Lockfile:** it must keep the Linux builds of native packages (rolldown, lightningcss, sharp, Sätteri, the Astro
  compiler), or Cloudflare's build fails. If npm drops them, regenerate it from a clean `node_modules` (npm/cli#4828).

## Verifying changes

- There is no test suite. Run `npm run check` and `npm run build`, then check the affected pages in a browser, in light
  and dark mode and at phone width, and look for console errors.
- For changes meant to preserve output, compare the new `dist/` with a copy of the previous build. URLs, heading ids,
  `content.json` and `feed.xml` entry ids must not change unless that is the point.
- In sandboxed Claude sessions, local ports may be blocked: preview the build with the `astro-preview` configuration
  in `.claude/launch.json`. If npm can't write its cache, set `npm_config_cache` to a writable folder.

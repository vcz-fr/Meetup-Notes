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
  Vite rewrites CSS down to `vite.build.cssTarget` in `astro.config.mjs`, a dated snapshot of that line: move it
  forward when using a newer feature, or the build silently polyfills or flattens it.

## Layout

| Path | What it holds |
|---|---|
| `src/content/posts/YYYY/MM/YYYY-MM-DD-slug.md` | Notes: `title`, `categories` (e.g. `["meetups/best-bdx"]`). Date and slug come from the filename |
| `src/content/groups/<id>.md` | Meetup groups: `collection` (matches the posts' `categories`), `human-name`, optional intro text |
| `src/content.config.ts` | Collections. Post ids keep the raw path (no slugify) so the filename can be parsed |
| `src/lib/posts.ts` | Post URL, date, plain text, word count and reading time (170 wpm), date formats |
| `src/lib/nofollow.mjs` | Sätteri mdast plugin: `rel="nofollow"` on every link outside vcz.fr |
| `src/layouts/Base.astro` | The only layout: `<head>` (SEO, canonical, feed link, JSON-LD), header |
| `src/pages/` | Home (renders `README.md`), `[...post].astro`, `meetups/`, `search.astro`, `404.astro` |
| `src/pages/_<name>.js` | A page's scripts, next to it and bundled by Vite: `_search.js` and the vendored `_fuse.min.js` |
| `src/pages/*.ts` | `feed.xml` (Atom), `content.json` (search index), `stats.json`, `sitemap.xml` |
| `src/components/Toc*.astro` | Table of contents nested from the rendered headings |
| `src/styles/global.css` | All site CSS, plus Shiki's dark-theme switch |
| `public/assets/global/`, `public/assets/slides/` | Post images and slide files, linked from posts by absolute path |
| `public/_headers` | Cloudflare Pages response headers: Content-Security-Policy, immutable caching of `/_astro/*` |

## Pitfalls

- **`.gitignore` is deny-all with an allowlist.** A new file type or root file is silently ignored until it is
  allowlisted. Check with `git check-ignore --no-index -v <path>`.
- **Scripts next to pages need a `_` prefix:** Astro turns any other `.js`/`.ts` file in `src/pages/` into an
  endpoint.
- **URLs are frozen.** A post's URL is `/<categories>/<yyyy>/<mm>/<dd>/<slug>`, built from its filename and
  `categories`. Renaming a file or changing its categories changes the URL, and there are no redirects.
  `build.format: 'preserve'` produces the Jekyll file layout (`<slug>.html`, `meetups/index.html`,
  `meetups/<group>.html`). Cloudflare serves `/page.html` at `/page` and redirects the former, so canonical links,
  the sitemap, feed links and internal links all use the extensionless URL; Jekyll's `.html` links keep working
  through that redirect.
- **Feed ids:** Atom entry ids are the post URL without `.html`, as jekyll-feed made them. Changing them makes feed
  readers show every entry as unread again.
- **kramdown leftovers in posts:**
  - Don't write `{:rel="nofollow"}`: `src/lib/nofollow.mjs` adds it to every link outside vcz.fr and its subdomains,
    and kramdown attribute lists are no longer parsed, so one would show as text.
  - Definition lists (`: definition`) are enabled in `astro.config.mjs`.
  - Liquid does not run: link other posts by root-relative URL, not `{% post_url %}`.
- **Astro 7's Markdown processor is Sätteri,** not unified: remark/rehype plugins don't apply. A Sätteri plugin is a
  plain object, `{ name, <nodeType>(node, ctx) }`; `defineMdastPlugin` only adds types and isn't worth the dependency.
- **CommonMark is stricter than kramdown:** a sub-list under `1.` needs 3 spaces of indent, tables need a `|---|` row,
  a line starting with `2019.` becomes a list, and switching between `-` and `*` starts a new list.
- **Heading ids** (github-slugger) matched kramdown's on every existing post. External deep links depend on them.
- **Markdown cache:** Astro caches rendered Markdown. After changing `src/lib/nofollow.mjs`, delete `.astro` and
  `node_modules/.astro` before building.
- **Search:** `search.astro` imports `src/pages/_search.js`, which imports the vendored `_fuse.min.js`; Vite bundles
  both. Fuse is deliberately not an npm dependency. Upgrade by copying `dist/fuse.basic.min.mjs` from the npm package
  over `_fuse.min.js`; the basic build has no extended search or logical queries (use `dist/fuse.min.mjs` if needed).
  `content.json`, which it reads, is shaped like the Jekyll version, as is `stats.json`; keep both shapes stable.
  `_search.js` injects `content` with `innerHTML`, so `content` keeps HTML entities encoded, as Jekyll's `strip_html`
  did: never decode them there. Titles and group names are raw text: `_search.js` escapes them.
- **Content-Security-Policy** (`public/_headers`): same-origin resources only, plus inline styles.
  An external image, an inline script or an embed is blocked until the policy allows it. `astro preview` ignores
  `_headers`: test the policy on a Pages preview deploy.
- **Licence notices:** Vite's minifier drops every comment, including Fuse's own `/** … */` banner. `astro.config.mjs`
  keeps legal comments, so `_search.js` carries Fuse's notice as a `/*! … */` comment; keep it when editing.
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

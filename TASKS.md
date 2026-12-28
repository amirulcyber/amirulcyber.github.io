# TASKS.md — amirulcyber.com SEO & AI Visibility

Board conventions: `OPEN` · `DONE (<date>)` · `BLOCKED (<unblocker>)` · `NOT STARTED`.
Excluded from Jekyll build via `_config.yml` (`exclude:`).

## Tier 1 — Technical SEO, Entity Graph & Discovery (Repo)

- [x] **Fix X/Twitter handle everywhere** (`https://x.com/amirul_cyber` / `@amirul_cyber` in `about.md`, `_layouts/default.html`, `_posts/2026-09-01-welcome-to-amirulcyber.md`, `_posts/2026-09-22-ilmu-ai-cyber-security-strength.md`, `_config.yml`) — `DONE (2026-12-23)`
- [x] **Enable RSS/Atom feed** (`jekyll-feed` in `_config.yml`, `{% feed_meta %}` in `_layouts/default.html`, RSS link in footer) — `DONE (2026-12-23)`
- [x] **Unify Person / Site entity graph** (`social:` + `logo:` + `author: Amirul Iman` in `_config.yml`, `@id` on `about.md` `Person` JSON-LD, `BreadcrumbList` on `_layouts/article.html`, fallback `page.updated | default: page.last_modified_at`) — `DONE (2026-12-23)`
- [x] **Strengthen homepage & regional positioning** (`description:` on `index.md` naming Amirul Iman / Amirul Cyber / Malaysia & South East Asia independent threat intelligence) — `DONE (2026-12-23)`
- [x] **Fix technical SEO & MWG defects** (exclude `edu/` from `sitemap.xml`, add `eager=true` to Figure 1 in `2026-11-12-ah-san-stealer-panel.md`, eliminate duplicate `og:image`/`twitter:image` in `_layouts/default.html`, wrap nav in `<header>` landmark) — `DONE (2026-12-23)`
- [x] **Tighten post metadata** (expand ILMU AI 29-char description + add `image:`, add `image:` to CIMB post, trim 5 descriptions >165 chars to 147–160 chars) — `DONE (2026-12-23)`
- [x] **Add AI & security discovery files** (`llms.txt` at site root; `.well-known/security.txt` with `include: [".well-known"]` in `_config.yml`) — `DONE (2026-12-23)`
- [x] **Add internal topic-cluster cross-links** (OPTIMJACK ↔ PolinRider, LHDN Silver Fox ↔ Ah San Stealer, MY Financial Attacks ↔ Mortgage Portal ↔ CIMB, ILMU AI ↔ Local 7B ↔ `/security/`) — `DONE (2026-12-23)`

## Tier 2 — Content & AI-Citation Structure (GEO / AEO)

- [x] **Add concise FAQ + timeline/scorecard tables** to flagship posts (`LHDN Silver Fox`, `PolinRider`, `Ah San`, `ILMU AI`) with `last_modified_at` matching the OPTIMJACK update pattern — `DONE (2026-12-23)`
- [ ] ~~**Publish companion IOC repository on GitHub**~~ — `CANCELLED (2026-12-23: keep IOCs canonical on amirulcyber.com so search and AI crawlers index the blog directly)`

## Instrumentation

- [x] **Counted short links** — `/news-redirect/?id=<key>` forwards to the target in `_data/redirects.yml` (`news-redirect.html`, `_layouts/redirect.html`, `assets/js/news-redirect.js`, `gtm-head.html immediate=true`). GA4 records the open as a page_view whose `page_location` keeps `?id=<key>`; a `news_redirect` event with `redirect_id` / `redirect_target` / `redirect_title` is pushed to the dataLayer as well. Verified in headless Chromium: forwards in ~0.4 s, the `page_view` with `dl=…news-redirect/?id=202612-SC-LEAK` reaches `google-analytics.com/g/collect`, unknown ids render a "not active" card with no forward, and an ad-blocked GTM container still forwards in ~0.3 s. The destination URL is shown as its own clickable link on the interstitial, so a stalled forward is still escape-hatch-able. — `DONE (2026-12-28)`
- [ ] **GA4 side of the `news_redirect` event** — in container `GTM-5P6JQDXX`: Trigger = Custom Event `news_redirect`, Tag = GA4 Event `news_redirect` carrying `redirect_id`, `redirect_target`, `redirect_title`. Until that tag exists the page_view layer still counts every open and the event layer is dropped silently. — `NOT STARTED`

## Tier 3 — Off-Site Authority & Indexing (Owner Actions)

- [ ] **Submit `https://amirulcyber.com/sitemap.xml`** in Google Search Console and Bing Webmaster Tools (enable IndexNow on Bing) — `NOT STARTED`
- [ ] **Syndicate new posts within 24h** to X (`@amirul_cyber`), Infosec.exchange/Bluesky, LinkedIn, HN/r/netsec, and OTX/Malpedia references — `NOT STARTED`
- [ ] **Close `sameAs` backlink loop** (ensure GitHub profile README, `x.com/amirul_cyber` bio, and `amirulcyber.carrd.co` link directly to `https://amirulcyber.com`) — `NOT STARTED`

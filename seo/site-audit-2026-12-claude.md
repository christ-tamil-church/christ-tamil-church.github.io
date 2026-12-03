# Christ Tamil Church site audit, December 2026

Audited 2 December 2026 at commit `2fd65f3`, against https://christtamilchurch.com. Audit only; no source changed.

A separate report, `seo/site-audit-2026-12.md`, was created by another process while this audit ran. It was left untouched. Its finding IDs (A01, S01…) are unrelated to the F-numbers here.

## 1. Executive summary

**Overall: healthy for search, too slow on phones.** Search engines can read every page. Nothing is broken at P0 level.

- Search basics are sound: 17 pages, all indexable, each with a unique title and description, a correct canonical, one H1 and full text in the HTML.
- **When the app starts in the browser, it throws away the finished page and rebuilds it (F01).** This defeats image lazy loading. `/events/` downloads all 12 photos (2.3 MB) at once on a phone, and the YouTube player is requested twice.
- **The inner-page headline animation makes pages register as blank for about 3 seconds (F02).** Turning that one animation off brought `/worship/` from 3.0 s to 0.6 s in a controlled test.
- Homepage photos are too heavy: 610 KB on phones and 969 KB on desktop (F03).
- Mobile LCP is 7.3 s on Home, 11.8 s on Sermons and 5.1 s on Events. The target is 2.5 s.
- Small gold and green text is too faint for many readers on every page except Home (F04).
- Tests exist and pass, but nothing runs them before the site deploys. The type check currently fails (F05).
- Old `.us` deep links return 404 (F08).
- The church's structured data uses a "place" type with properties only an "organization" has (F09).
- FAQ rich results no longer exist in Google, so one item in the SEO plan is obsolete (F15).

**Top five actions:** F01 hydrate, F02 hero animation, F03 hero images, F04 contrast, F05 tests in deploy.

## 2. Baseline

Build exit 0 (Vite 6.4.3, Node 24.16.0). Tests exit 0: 358 passed in 11 files. `npm run test:types` **exit 2**:

```
tests/unit/inAppBrowser.test.tsx(2,53): error TS2307: Cannot find module 'node:fs' or its corresponding type declarations.
tests/unit/inAppBrowser.test.tsx(3,32): error TS2307: Cannot find module 'node:path' or its corresponding type declarations.
tests/unit/inAppBrowser.test.tsx(133,21): error TS2304: Cannot find name '__dirname'.
tests/unit/inAppBrowser.test.tsx(136,31): error TS7006: Parameter 'name' implicitly has an 'any' type.
```

JS is 407,563 B (118 KB gzip) in one file. CSS is 188,731 B (32 KB gzip) in one file. `dist/` is 11,163,028 B in 93 files. Request counts and weight per route are in section 5.

Largest source contributions to the JS (minified bytes, from the source map): react-dom 130,489; audioSermons data 40,409; sermonVideos data 24,249; lucide icons 21,284; AudioSermons page 12,390; clayPot data 10,952. Used during load of `/visit/`: 203,298 of 389,757 JS characters and 21,026 of 188,682 CSS characters.

### Lighthouse 13.6.0, live site, headless Edge 158, simulated throttling, median of 3

| Page | Device | Perf | A11y | SEO | LCP s (≤2.5) | CLS (≤0.1) | TBT ms | LCP element |
|---|---|---|---|---|---|---|---|---|
| / | mobile | 73 | 98 | 100 | **7.27** | 0 | 113 | event card title text |
| / | desktop | 92 | 98 | 100 | 1.76 | 0 | 0 | "10:30 AM" card text |
| /visit/ | mobile | NO_FCP in 2 of 3 (one run: 99) | 100 | 100 | 1.67 (1 run) | 0 | 38 | hero lede |
| /visit/ | desktop | 98 | 100 | 100 | 1.10 | 0 | 0 | h2 "Join us for worship…" |
| /worship/ | mobile | NO_FCP ×3 | – | – | – | – | – | – |
| /worship/ | desktop | NO_FCP ×3 | – | – | – | – | – | – |
| /sermons/ | mobile | 69 | 96 | 100 | **11.84** | 0 | 162 | h1 "Moments remembered." |
| /sermons/ | desktop | 88 | 96 | 100 | 2.31 | 0.016 | 0 | h1 "Moments remembered." |
| /sermons/audio-archive/ | mobile | 81 | 96 | 100 | **4.31** | 0 | 169 | hero paragraph |
| /sermons/audio-archive/ | desktop | 97 | 96 | 100 | 1.17 | 0 | 0 | h1 |
| /events/ | mobile | 77 | 96 | 100 | **5.07** | 0 | 180 | not reported |
| /events/ | desktop | 96 | 95 | 100 | 1.31 | 0 | 0 | poster date |
| /contact/ | mobile | NO_FCP ×3 | – | – | – | – | – | – |
| /contact/ | desktop | 98 | **93** | 100 | 1.06 | 0 | 0 | not reported |
| Clay Pot: Pentecostal Paradoxes | mobile | 87 | 100 | 100 | **3.70** | 0 | 59 | article paragraph |
| Clay Pot: Pentecostal Paradoxes | desktop | 98 | 100 | 100 | 1.14 | 0.024 | 0 | article paragraph |

- INP: **no field data**. The CrUX API returned 403 and PageSpeed returned 429 without a key.
- `NO_FCP` means Lighthouse never saw content paint. The cause is F02. Scores are not estimated.
- 11 reports (Home, most of `/visit/`) were discarded and rerun because they overlapped with my own browser checks. The other audit may also have been running for part of the time, which could explain two low outliers (Home desktop 65, Visit desktop 70). Medians absorb them.

## 3. Earlier findings

| Earlier item | Status | Evidence |
|---|---|---|
| T1 two domains | Fixed for homepages; `.us` deep links **open** | F08 |
| T2 deep links served as 404 | Fixed | 17 URLs prerendered; live `/visit/` 200 |
| T3 client-only rendering | Fixed for crawlers; the browser still discards the HTML | F01 |
| T4 no structured data | Fixed in part; FAQ part **obsolete** | F09, F15 |
| T5 no sitemap/robots | Fixed | live both 200; sitemap lists 17 URLs |
| T6 inconsistent listings | Needs access | section 7 |
| T7 no Open Graph tags | Fixed; one shared image for all pages **open** | F12 |
| Registry: homepage hero omits "Downers Grove" | Open; low impact (title, description, footer and schema have it) | `src/pages/Home.tsx` lede |
| Registry: no FAQ sections | Content still useful; markup obsolete | F15 |
| Registry: no geo coordinates | Open | F09 |
| 2 Dec: trailing-slash links, lastmod, nested `<main>`, Contact address | Fixed, no regression | no internal link hits a redirect |

## 4. Findings

| ID | Area | Pri | Evidence | Impact | Recommended fix | Files | Effort | Regression risk | How to verify |
|---|---|---|---|---|---|---|---|---|---|
| F01 | React startup | P1 | **Confirmed.** `src/main.tsx` uses `createRoot` over prerendered HTML. Image requests at 375 px: `/events/` 13, but 2 with the bundle blocked and 2 with an empty `#root`; `/connect/` 7 vs 2 vs 2. `/sermons/` embed requested twice (677 ms, 914 ms) | 2.3 MB of photos on `/events/`, 1.3 MB on `/connect/`, duplicate YouTube load, entrance animation plays twice | Use `hydrateRoot`. First make the first client render match the server: the `StickySundayBar` portal and `useMediaQuery` in FollowTheLight differ today. Keep `createRoot` when `#root` is empty (dev) | `src/main.tsx`, `src/pages/Home.tsx`, `FollowTheLight.tsx` | M | Medium: homepage motion | About 2 image requests; no hydration warnings on all 17 routes |
| F02 | Hero animation | P1 | **Confirmed.** `src/components/InnerHero.css:24` animates the whole hero copy from `opacity: 0`. Unthrottled FCP: `/worship/` 3,044 ms, or 572 ms with only this animation off; `/contact/` 3,048 vs 584 ms. `AudioSermons.css:55`, `Sermons.css:16` and the Home hero use the same pattern (Likely; not isolated) | Pages register as blank for about 3 s in lab metrics, probably also in field LCP. Visible paint is likely earlier, as the animation runs on the compositor | Keep the motion but animate only `transform` for the h1 and lede | `InnerHero.css`, then others one at a time | S | Low: subtle visual change, needs design approval | Lighthouse completes on `/worship/` and `/contact/` |
| F03 | Homepage image | P1 | **Confirmed.** `ctc-hero-background-green-mobile.webp` 610,100 B (842×941) and `ctc-hero-background-green.webp` 968,564 B (1672×941) both ship, Home only. No `srcset`, preload or `fetchpriority`. Lighthouse estimates 524 KB (mobile) and 739 KB (desktop) savings | Over half of the homepage's 1.1 MB (phone) / 1.45 MB (desktop) | Re-encode, add AVIF and `srcset`, add `fetchpriority="high"` | `images.ts`, `Home.tsx`, assets | S | Low: compare visually | Weight; side-by-side screenshots |
| F04 | Contrast | P1 | **Confirmed** (axe at 375/768/1440). `--gold` on white 2.94, cream 2.72, sage 2.61; `--green-deep` on white 2.98; `--clay-dark` on cream 4.17, sage 4.00; footer headings 2.99 (`layout.css` h3). Contact desktop A11y 93 | Elders and low-vision visitors miss labels and links; the template requires 4.5:1 | `#7d5c26` (already the CTA hover: 6.12/5.66/5.42) for small labels and links; lighter footer heading. Large green headline words need only 3:1. Update the template's eyebrow guidance | `styles.css`, `layout.css`, page CSS | M | Medium: brand colour, needs approval | axe: zero contrast violations |
| F05 | CI | P1 | **Confirmed.** `.github/workflows/deploy.yml` runs only install and build; type check fails as above | A broken page can deploy automatically each day | Add `npm test` before Build. Add `@types/node`, fix the four errors, then add `test:types` | `deploy.yml`, `package.json`, `tests/tsconfig.json` | S | Low: a failing test stops a deploy, by design | A deliberate failure on a branch stops the job |
| F06 | Sermons media | P1 | **Confirmed.** Mobile LCP 11.84 s, 2,196 KB, 53 requests. The embed includes 511 KB, 230 KB and 160 KB scripts. The iframe is `loading="lazy"` but near the first screen | Slowest page on the site | Fix F01 and remeasure. Then weigh click-to-play against the documented decision to keep a real embed for video search (`pages/sermons.md`) | `Sermons.tsx` | M | Medium: video indexing trade-off | Lighthouse; Search Console video report |
| F07 | Dependencies | P2 | **Confirmed.** `npm audit`: 12 (2 critical, 7 high, 3 moderate). Runtime package affected: react-router, high. No SSR server is deployed, so real exposure is low (Likely). Criticals are in test tooling | Maintenance risk | `npm audit fix` without `--force`; Vitest major separately. Move `@vitejs/plugin-react` to devDependencies | `package.json`, lockfile | S | Low–medium | Audit, build, tests |
| F08 | Old domain | P2 | **Confirmed.** `christtamilchurch.us/visit/` 404; `.us/` → `http://www.christtamilchurch.com/` → https apex | Old shared links fail | Forward with path, straight to `https://christtamilchurch.com`. **Requires hosting change** (DNS/forwarding) | none | S | Low | `curl -I` |
| F09 | Church schema | P2 | **Confirmed** in `src/seo.ts` `churchSchema`. `Church` is a schema.org Place, yet carries `foundingDate`, `email`, `knowsLanguage`, `areaServed` and acts as `publisher`. No `geo` | Weaker entity signal. Google's gallery lists Local business and Organization, not Church | `"@type": ["Church", "Organization"]`. Add `geo` only once verified | `seo.ts`, tests | S | Low | Schema validator; `seo.test.ts` |
| F10 | Fonts | P2 | **Confirmed.** The same Google CSS is loaded by `index.html` and an `@import` at `src/styles.css:1`. Lighthouse: 880 ms render-blocking on Home mobile. Fonts are 341 KB on Home, 249–329 KB elsewhere. Space Grotesk is requested at 300–600, but CSS weights run to 850; Fraunces 400 is used (`Visit.css`) but not requested; JetBrains Mono is named but never loaded | Slower first paint; synthetic weights | Delete the `@import`; align weights. Then consider self-hosting with Tamil subsets | `styles.css`, `index.html` | S, then M | Low, then medium | One font CSS request; check Tamil text |
| F11 | Video/audio search | P2 | **Likely.** Google wants a watch page whose "main purpose is to show users a single video"; `/sermons/` is a library. Its `VideoObject` has the required properties. Audio `ItemList` is valid but not a rich-result type, and is 65,517 B of the 206,333-character page. `AudioObject.uploadDate` uses the sermon date | Limited video results | Pilot 3–5 sermon pages only with real summaries from the church. Trim audio JSON-LD; use `dateCreated` | `seo.ts`, future route | L | Low | Search Console |
| F12 | Social and article data | P2 | **Confirmed.** `prerender.mjs` gives every page the same `og:image` (1600×1236) and `og:type=website`. Clay Pot articles show author and date but have no `Article` markup | Identical WhatsApp previews | Optional per-page image in `pageMeta`, 1200×630; `Article` markup on Clay Pot | `seo.ts`, `prerender.mjs` | M | Low | Built head; Rich Results Test |
| F13 | Bundle split | P2 | **Confirmed.** Every route loads audio, video and Clay Pot data (section 2), because `App.tsx` imports all pages and `seo.ts` imports the data | About 75 KB of minified data unneeded on most pages | After F01, lazy-load AudioSermons first. Its chunk must load before hydration or content will flash | `App.tsx`, `main.tsx`, `seo.ts`, `entry-server.tsx` | M | Medium | Bundle size; no warnings |
| F14 | Image sizing | P2 | **Confirmed.** Only the flyer has `srcset`. sunday-school-coloring 428 KB, fellowship-picnic 394 KB, bible-study-circle 384 KB. Lighthouse estimates 2,169 KB savings on `/events/` desktop | Heavy ministry pages | 640/1024 WebP variants through `images.ts`; Events first | `images.ts`, page files | M | Low | Page weight |
| F15 | SEO plan | P2 | **Confirmed.** Google: FAQ rich results stopped appearing 7 May 2026. `content-pillars.md` and the registry still ask for `FAQPage`; the planned `/tamil-church-chicago` overlaps `/` | Wasted work, cannibalization | Keep FAQs as visible content, drop the markup goal, do not build a competing hub | `seo/*` | S | None | Review |
| F16 | First-visit content | P2 | **Confirmed.** `/visit/` does not cover parking, dress or service length. No in-content link to `/contact/` on Home, Visit, Worship, Connect or Events (header and footer have one) | Primary success is getting in touch | Add facts once leadership confirms; add a "talk to us first" link | `Visit.tsx` | S | Low | 3 widths |
| F17 | No-JS display | P2 | **Confirmed.** With JavaScript off, after 2.5 s, some text stays at `opacity: 0`: Visit 23 of 30 elements, Worship 18/24, Events 36/51 | Blank bands if the script fails; the text is still in the HTML | Set a `js` class in the head and hide only under it | `index.html`, reveal CSS | S | Low | Repeat with JS off |
| F18 | Head on navigation | P3 | **Likely** (code). `Layout.tsx` updates title, description, canonical and OG, but not JSON-LD or robots | In-app navigation only | Update JSON-LD, or accept | `Layout.tsx` | S | Low | Navigate and inspect |
| F19 | Small accessibility items | P3 | **Confirmed.** Untagged Tamil `சேவை` at `Serve.tsx:104`. Heading order skips to h3 in the footer on Home and Contact. "All" filter on Sermons 16 px wide. First Tamil article has a 353 px unbroken link on a 375 px screen | Minor | `lang="ta"`, footer h2, wider filter, `overflow-wrap` | listed files | S | Low | axe; 375 px check |
| F20 | Titles | P3 | **Confirmed.** Home 61, Worship 62 and one Clay Pot title 62 characters; Worship description 166 | Possible truncation | Trim the Worship description | `seo.ts` | S | None | `seo.test.ts` |
| F21 | Leftovers | P3 | **Confirmed.** SPA redirect script in `index.html` is dead code. 12 unreferenced local images including `ctc-hero-community-v2.png` (2.5 MB): untracked, **never shipped**. 20 unused image registry keys, whose local files ship in `dist` but are not downloaded by visitors. `PhotoCollage` and `PathwayMarker` unused. CSS pruner reports 25 branches; some ClayPot ones are dynamic. No `--ql-*`/`--qgm-*` remain. `site-architecture.md` still says no test runner | Clutter | Small commits; check dynamic names first | various | S | Low | Build, visual check |
| F22 | Pastor names | P3 | **Needs leadership.** The registry says not to name a pastor; the audio archive description names "Rev. Godwin Kanakaraj" | Possible policy conflict | Ask whether historic sermon credits are fine | `seo.ts` | S | None | Decision |
| F23 | CI Node version | P3 | **Confirmed.** `deploy.yml` uses Node 20; local is 24 | Node 20 is past end of life | Move to 22 or 24 | `deploy.yml` | S | Low | Build |

Totals: P0 0, P1 6, P2 11, P3 6.

## 5. Route matrix

Weight and requests are a cold live load without scrolling, 375 px / 1440 px, transfer KB. Every page is self-canonical, indexable, has one H1, and has the same main text with and without JavaScript. "Base" = Church + WebSite.

| URL | Title (length) | Description (length) | H1 | Canonical | Schema | Indexable | Weight KB; requests | Issues |
|---|---|---|---|---|---|---|---|---|
| / | Christ Tamil Church – Tamil Church in Chicago (Downers Grove) (61) | Christ Tamil Church is a Tamil Christian church family serving Chicago and its suburbs. Join us Sunday 10:30 AM at 1330 63rd St, Downers Grove, IL. (147) | காரிருள் நீங்கிடக் காசினி மீதிலே, கதிரொளியாய் ஜெனித்தார். | self | Base | yes | 1101 / 1451; 15 req | F01 F03 |
| /visit/ | Plan Your Visit – Tamil & English Church, Downers Grove IL (58) | New to Christ Tamil Church? Worship Sunday 10:30 AM at 1330 63rd St, Downers Grove, IL. What to expect, our mission, and what we believe. (137) | A church home where you can belong. | self | Base + BreadcrumbList | yes | 418 / 418; 11 | F02 F04 F16 |
| /worship/ | Sunday Tamil & English Worship, 10:30 AM – Christ Tamil Church (62) | Live Tamil and English worship, prayer, Scripture, and a Bible-based sermon every Sunday 10:30 AM in Downers Grove, IL, with children's ministry and fellowship after. (166) | Come as you are. Worship with us. | self | Base + BreadcrumbList | yes | 418 / 418; 11 | F02 F04 F20 |
| /grow/ | Bible Study, Prayer & Kids Ministry – Christ Tamil Church (57) | Grow in faith with weekly Bible study, prayer gatherings, B.L.A.S.T. Sunday School, and Kids Circle at a Tamil church in the Chicago suburbs. (141) | Rooted in Christ. Growing together. | self | Base + BreadcrumbList | yes | 747 / 715; 14 | F01 F04 F14 |
| /grow/bible-study-prayer/ | Tamil Bible Study & Prayer in Chicago – Christ Tamil Church (59) | Friday Bible study, weeknight prayer, and monthly fasting prayer with a Tamil church family in Downers Grove, IL. No Bible background needed. (141) | Know God through Word and prayer. | self | Base + BreadcrumbList | yes | 1080 / 1080; 15 | F01 F04 F14 |
| /grow/sunday-school/ | B.L.A.S.T. Sunday School for Kids – Christ Tamil Church (55) | Bible Learning And Spiritual Training for children of all ages, every Sunday during the sermon at Christ Tamil Church in Downers Grove, IL. (139) | Helping children grow strong in God’s Word. | self | Base + BreadcrumbList | yes | 1218 / 1218; 15 | F01 F04 F14 |
| /grow/kids-circle/ | Kids Circle Children's Ministry – Christ Tamil Church (53) | A brief, joyful Bible teaching moment for children inside Sunday worship at Christ Tamil Church, a Tamil family church near Chicago. (132) | A little space for faith to bud and bloom. | self | Base + BreadcrumbList | yes | 1163 / 1163; 16 | F01 F04 F14 |
| /grow/clay-pot/ | Clay Pot (மண்பாண்டம்) – Writings from Christ Tamil Church (57) | The writings column of Christ Tamil Church Chicago: pastoral letters and reflections on Scripture, in Tamil and English. (120) | மண்பாண்டம் Clay Pot | self | Base + BreadcrumbList | yes | 669 / 669; 15 | F01 F04 F14 |
| /grow/clay-pot/theermanangalum-thadumaatrangalum/ | தீர்மானங்களும் தடுமாற்றங்களும் – Clay Pot, Christ Tamil Church (62) | A New Year letter in Tamil by Rev. Jagan Sathiya Seelan, from Clay Pot, the writings column of Christ Tamil Church Chicago. (123) | தீர்மானங்களும் தடுமாற்றங்களும் | self | Base + BreadcrumbList | yes | 435 / 460; 12 | F04 F12 |
| /grow/clay-pot/marumalarchi-aani-adippoma/ | மறுமலர்ச்சி ஆணி அடிப்போமா? – Clay Pot, Christ Tamil Church (58) | A November letter in Tamil by Rev. Jagan Sathiya Seelan for Reformation Day, from Clay Pot, the writings column of Christ Tamil Church Chicago. (143) | மறுமலர்ச்சி ஆணி அடிப்போமா? | self | Base + BreadcrumbList | yes | 460 / 460; 12 | F04 F12 |
| /grow/clay-pot/pentecostal-paradoxes/ | Pentecostal Paradoxes – Clay Pot, Christ Tamil Church (53) | A Pentecost Sunday reflection by Ajith Samuel on the striking parallels and contrasts between Mount Sinai and Mount Zion. (121) | Pentecostal Paradoxes | self | Base + BreadcrumbList | yes | 460 / 460; 12 | F04 F12 |
| /serve/ | Community Outreach & Serving – Christ Tamil Church (50) | Serve neighbors across Chicagoland with Christ Tamil Church through food packaging, meals, and practical care for people in need. (129) | Love your neighbor in practical ways. | self | Base + BreadcrumbList | yes | 599 / 598; 14 | F04 F19 |
| /sermons/ | Tamil Sermons & Worship Videos – Christ Tamil Church (52) | Watch and search more than 10 years of Tamil and English worship, sermons, devotionals, VBS, and celebrations from Christ Tamil Church Chicago. (143) | Faith shared. Moments remembered. | self | Base + BreadcrumbList + VideoObject | yes | 990 / 990; 38 (Lighthouse, with player: 2196 / 2499; 53) | F01 F04 F06 F11 |
| /sermons/audio-archive/ | Tamil Audio Sermons 2015–2020 – Christ Tamil Church (51) | Listen to Sunday sermons from Christ Tamil Church Chicago's first years, 2015 to 2020, mostly in Tamil, by Rev. Godwin Kanakaraj and others. (140) | Sermons from our first years. | self | Base + BreadcrumbList + ItemList | yes | 508 / 508; 13 | F04 F11 |
| /connect/ | Fellowship & Church Family – Christ Tamil Church Chicago (56) | Fellowship meals, picnics, family camp, Harvest Festival, and Christmas carol rounds: find your Tamil church family in the Chicago suburbs. (139) | Come as a guest. Leave as family. | self | Base + BreadcrumbList | yes | 1704 / 1704; 17 | F01 F02 F04 F14 |
| /events/ | Church Events & Gatherings – Christ Tamil Church Chicago (56) | Weekly worship Sunday 10:30 AM, Bible study, prayer, VBS, the June picnic, and Labor Day family camp at Christ Tamil Church in Downers Grove, IL. (145) | There is a place for you here. | self | Base + BreadcrumbList | yes | 2802 / 2802; 25 | F01 F02 F04 F14 |
| /contact/ | Contact & Directions – Christ Tamil Church, Downers Grove (57) | Call (773) 936-3097, email, or get directions to 1330 63rd St, Downers Grove, IL. Questions and prayer requests welcome. (120) | Let’s start a conversation. | self | Base + BreadcrumbList | yes | 417 / 417; 11 | F02 F04 F19 |

`404.html` carries noindex and is served with status 404. The 21 legacy pages are instant meta refreshes with no chains or broken targets; Google treats instant meta refresh as a permanent redirect.

## 6. Keywords and content

Search volumes and rankings were not available and are not guessed.

| Query | Page that should answer it | State |
|---|---|---|
| Tamil church Chicago | `/` | Title matches; visible headline is a weekly Tamil line |
| Tamil church Downers Grove | `/contact/` and `/` | Covered in title, address and schema |
| Tamil Christian church Illinois | `/` | Covered mostly by "IL" in the address |
| Tamil worship service near me | `/worship/` | Covered; also depends on the Business Profile |
| Indian church Chicago suburbs | `/visit/` | Gap. One honest sentence, wording approved by leadership |
| தமிழ் சபை சிகாகோ | none | Gap. Add church-approved Tamil text to `/visit/` |
| Tamil sermons | `/sermons/` and `/sermons/audio-archive/` | Clear split: video and audio |
| Tamil Bible study | `/grow/bible-study-prayer/` | Covered |
| Tamil Sunday school | `/grow/sunday-school/` | Title omits "Tamil"; add if accurate |

- **Cannibalization:** none today; the risk is future hub pages (F15).
- **Thin:** `/contact/` (91 words) and `/serve/` (192). Contact lacks the service time in its main content.
- **Bilingual:** Tamil is real, tagged text except one word (F19). One Tamil welcome page is justified if a church member writes it. Use hreflang only if it truly matches `/visit/`.
- **Links:** every page is within two clicks of Home. Breadcrumbs exist in markup only. "Learn more" on `/worship/` should name its destination.
- **AI search:** robots allows all crawlers; facts come from one data file. Google says no AI text files or special markup are needed, and none is recommended.

## 7. Manual checklist (needs access)

- [ ] Search Console: verify the domain (two Google verification TXT records exist), submit the sitemap, check the 17 URLs and the video report
- [ ] Business Profile: name, 10:30 AM, (773) 936-3097, website. Directories list Christian Worship Center at the same 1330 63rd St, so check the two listings stay separate
- [ ] Citations: two web searches found no Downers Grove listing by name. Create or correct Apple Maps, Bing Places and Yelp. A "Tamil UCC" listing in Westchester shows 12:30 PM; ask leadership whether it is this church's former listing before acting
- [ ] YouTube: website URL and "Downers Grove" in channel and video descriptions
- [ ] Domain provider: `.us` forwarding with paths (F08)
- [ ] Leadership: map pin, parking, pastor naming (F22), Tamil wording

## 8. Phased plan

Each item is one commit, tested alone.

1. **Quick wins:** F05 → F03 → F10 remove `@import` → F07 → F23 → F19 → F20
2. **Performance:** F01 → F02 InnerHero, then Sermons, Audio, Home → remeasure → F14 one page at a time → F06 → F13
3. **SEO and content:** F09 → F12 → F04 footer, then one page per commit → F16 → F17 → F15 → F18
4. **Long-term:** F11 pilot, self-hosted fonts, Tamil welcome page, F21

## 9. Healthy, and not checked

**Healthy:** robots, sitemap and 404; http, www and slash variants (single 301s); titles and canonicals; no console errors or failed requests; CLS at most 0.024; skip link and focus outlines on `/visit/`; strict TypeScript with no `any` in `src`; no unsafe HTML; no secrets found by pattern search; external links; reviewed listener and observer cleanup; all 156 archive.org recordings and all 179 unique YouTube videos respond; YouTube feed reachable, with a fallback in code; no embedded map; reduced-motion rules.

**Not checked:** field data; Search Console, Analytics, Business Profile; GitHub Actions logs (`gh` not installed); Rich Results Test (markup compared with documentation instead); scroll-performance traces of FollowTheLight; real phones and screen readers; mobile menu by keyboard; Lighthouse for `/worship/` and mobile `/contact/` (NO_FCP); phone overflow (my check was unreliable under mobile emulation, so no claim is made beyond F19).

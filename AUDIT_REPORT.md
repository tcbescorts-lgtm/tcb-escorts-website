# TCB Escorts LLC Website Audit

Site: https://www.tcbescorts.com (repo `tcbescorts-lgtm/tcb-escorts-website`, static HTML on Vercel)
Audit date: December 7 to 8, 2026. Branch: `claude/wizardly-hopper-78eywm`. Baseline commit: `aa7be26` (same as the live site).

## Owner decision, December 8, 2026: keep the old look

The owner reviewed the redesigned version and prefers the old site. The branch now keeps the **old look exactly** (header, buttons, text-message bubble, phone bar, footer, colors, fonts, images, homepage layout and page headings as written) and keeps only these hidden fixes:

- **I1:** the language script no longer swaps in stale English text. Visitors now see the text that is actually written in each page. Live today the About heading shows "BIG LOADS. SAFE ROADS.", Services shows "Pilot Car Escort Services", and the Service Area intro says "coast to coast". With the fix they show "About TCB Escorts", "Pilot Car Services for Oversize Loads" and the Mississippi home-base text from the page files.
- **A2:** "Across United States", "across the United States" and "nationwide" now say "48 contiguous states". The homepage heading wraps to three lines on desktop because of the longer wording.
- **A1, A3:** browser-tab titles of 60 characters or fewer, descriptions, link previews with a share photo, and canonical tags.
- **A4, A13:** internal links go straight to clean addresses (no redirect hop). Guides move to `/blog/<slug>` and the blog index to `/blog`, with 301 redirects from the old addresses.
- **D:** business, FAQ, breadcrumb and article data for search engines (not visible), and an updated sitemap with 17 URLs.

Removed from the branch and now only **proposals** in this report: the 5 service pages, the Credentials & Insurance page, the custom 404 page, the header phone number, the new buttons, the new footer, the phone bar change, the darker red, the self-hosted fonts, the image changes and the new headings. Section 3 scores and the after screenshots show the redesigned version, not the branch as it is now.

Checked on the kept-fixes version: old and new pages were screenshotted side by side at 390 and 1440 px on 8 pages. The look is the same, and the only differences are the corrected text above. The link check found 0 broken links and 0 redirects across 83 URLs.

## 1. Summary

The site was already in better shape than most small fleet sites: fast pages, consent-gated analytics, a real 48-state map with no Alaska or Hawaii, ten useful guides with sources, and good mobile layouts with no sideways scrolling. The problems were in four places:

1. **A script bug was changing the English text after every page load (I1).** The language switcher re-applied an old English dictionary on every visit. Live today, the About page heading reads "BIG LOADS. SAFE ROADS." instead of its real heading, the Services heading and intro change, and the page jumps (layout shift 0.18 on desktop). Search engines that render JavaScript see the old text too.
2. **Calls to action were inconsistent and partly broken on desktop.** The hero said "Contact Us", the closing sections said "Message Us" with an `sms:` link (which does nothing on most desktop computers), insurance requests were text-message only, and a floating text bubble sat on every desktop page. There was no phone number in the header.
3. **Coverage and keyword wording.** The homepage title, H1 and description said "Across the USA" / "Across United States" and the language file said "Nationwide" in several places, while the business serves the 48 contiguous states only. Several headings used "escort" without "pilot car", which competes with unrelated searches for that word.
4. **SEO plumbing.** Every internal link pointed at `page.html`, so each click cost a redirect hop. There were no service pages to rank for "lead pilot car", "high pole pilot car" and so on, Open Graph/Twitter tags were incomplete, only one JSON-LD block existed site-wide (on the homepage), the guides lived at `/blog-slug` instead of `/blog/slug`, and there was no custom 404 page.

All P0 and P1 items and most P2 items are fixed on the branch in 11 commits, each naming its defect IDs. Nothing has been merged to `main`.

## 2. How this was tested

- Every file in the repo was read, and the live homepage was fetched and compared with `main` (identical).
- **Playwright**: full-page screenshots of all 21 pages on iPhone SE, iPhone 13, Pixel 7, iPad portrait and widths 320, 360, 390, 412, 768, 1024, 1440 (231 before, 308 after including the new pages). Saved in `audit/screens/before/` and `audit/screens/after/`, with measured metrics (page width overflow, fixed elements, small tap targets) in `_metrics.json`.
- **Lighthouse 12.2.1** mobile (default throttling) and desktop on every page. Raw reports in `audit/lighthouse/before/` and `audit/lighthouse/after/`.
- Pages were served locally by a small server that applies the `vercel.json` clean URLs, redirects and rewrites. Lighthouse scores on vercel.com hosting will differ a little (CDN, compression, HTTP/2), but the before and after runs used the same setup, so the comparison is fair.
- The pushed branch was also checked on the Vercel preview deployment (real Vercel routing and headers): `/blog`, `/services/steer-escort`, `/credentials-insurance` and `/portal` return 200 with the right titles and H1s; a made-up path returns the custom 404; `/sitemap.xml` lists 23 URLs; the font files are served as `font/woff2` with a 1-year immutable cache. `/resources` and `/index.html` showed the final page (canonical `/blog` and `/`), but the fetch tool follows redirects, so the 301 status code itself could not be seen. **Owner: open www.tcbescorts.com/resources after merge and confirm the address bar changes to /blog.**
- Layout shift was measured separately in Chromium with a PerformanceObserver to find its cause.

Limits: this session's network blocks outside sites, so the external links (Evergreen Safety Council, FHWA, MDOT, UF T2) could not be opened. They are listed under "Needs input from owner". The YouTube thumbnail is also blocked here, which shows up as one console error in the homepage Lighthouse run; that error does not happen for real visitors.

## 3. Baseline and after scores

Scores are Performance / Accessibility / Best Practices / SEO. LCP is Largest Contentful Paint, CLS is Cumulative Layout Shift.

Before = live site (commit aa7be26). After = this branch. Blog posts moved from `/blog-slug` to `/blog/slug`; the Blog index was `/resources`.

| Page | Mobile before | Mobile after | Mobile LCP | Desktop before | Desktop after | Desktop CLS | Mobile weight KB |
|---|---|---|---|---|---|---|---|
| `/` | 84/95/96/100 | 96/100/96/100 | 4.3 s to 2.8 s | 94/95/96/100 | 100/100/96/100 | 0.129 to 0 | 788 to 436 |
| `/services` | 96/95/100/100 | 95/100/100/100 | 2.6 s to 2.9 s | 90/95/100/100 | 100/100/100/100 | 0.184 to 0 | 586 to 522 |
| `/services/lead-pilot-car` | new page | 97/100/100/100 | 2.6 s | new page | 100/100/100/100 | 0 | 307 |
| `/services/chase-pilot-car` | new page | 96/100/100/100 | 2.9 s | new page | 100/100/100/100 | 0 | 341 |
| `/services/high-pole-pilot-car` | new page | 97/100/100/100 | 2.6 s | new page | 100/100/100/100 | 0 | 319 |
| `/services/steer-escort` | new page | 96/100/100/100 | 2.7 s | new page | 100/100/100/100 | 0 | 327 |
| `/services/route-survey` | new page | 96/100/100/100 | 2.8 s | new page | 100/100/100/100 | 0 | 331 |
| `/service-area` | 97/95/100/100 | 96/100/100/100 | 2.5 s to 2.8 s | 99/95/100/100 | 100/100/100/100 | 0.048 to 0 | 453 to 402 |
| `/about` | 98/95/100/100 | 98/100/100/100 | 2.3 s to 2.4 s | 99/95/100/100 | 100/100/100/100 | 0.073 to 0 | 391 to 326 |
| `/credentials-insurance` | new page | 96/100/100/100 | 2.9 s | new page | 100/100/100/100 | 0 | 338 |
| `/contact` | 98/92/100/100 | 98/100/100/100 | 2.3 s to 2.4 s | 91/92/100/100 | 100/100/100/100 | 0.187 to 0 | 310 to 258 |
| `/careers` | 99/95/100/100 | 98/100/100/100 | 2.0 s to 2.4 s | 91/95/100/100 | 100/100/100/100 | 0.184 to 0 | 305 to 253 |
| `/blog` | 99/95/100/100 | 98/100/100/100 | 2.1 s to 2.3 s | 97/95/100/100 | 100/100/100/100 | 0.112 to 0 | 305 to 253 |
| `/blog/high-pole-pilot-car` | 98/95/100/100 | 97/100/100/100 | 2.2 s to 2.6 s | 100/95/100/100 | 100/100/100/100 | 0.039 to 0 | 328 to 276 |
| `/blog/how-to-hire-a-pilot-car-company` | 95/95/100/100 | 94/100/100/100 | 2.8 s to 3.1 s | 100/95/100/100 | 100/100/100/100 | 0.048 to 0 | 425 to 373 |
| `/blog/lead-vs-chase-pilot-car` | 96/95/100/100 | 96/100/100/100 | 2.6 s to 2.9 s | 100/95/100/100 | 100/100/100/100 | 0.048 to 0 | 390 to 338 |
| `/blog/pilot-car-faq` | 91/95/100/100 | 92/100/100/100 | 3.1 s to 3.4 s | 92/95/100/100 | 100/100/100/100 | 0.181 to 0 | 460 to 407 |
| `/blog/pilot-car-requirements-certification-and-insurance` | 94/95/100/100 | 94/100/100/100 | 2.6 s to 3.0 s | 100/95/100/100 | 100/100/100/100 | 0.048 to 0 | 390 to 337 |
| `/blog/pilot-car-route-planning-and-road-safety` | 95/95/100/100 | 95/100/100/100 | 2.8 s to 3.0 s | 100/95/100/100 | 100/100/100/100 | 0.048 to 0 | 418 to 366 |
| `/blog/steer-escort-vehicle` | 96/95/100/100 | 95/100/100/100 | 2.6 s to 3.0 s | 92/95/100/100 | 100/100/100/100 | 0.181 to 0 | 410 to 357 |
| `/blog/what-is-a-pilot-car` | 98/95/100/100 | 96/100/100/100 | 2.3 s to 2.7 s | 100/95/100/100 | 100/100/100/100 | 0.039 to 0 | 357 to 305 |
| `/blog/when-is-a-pilot-car-required` | 92/95/100/100 | 90/100/100/100 | 3.2 s to 3.6 s | 92/95/100/100 | 100/100/100/100 | 0.181 to 0 | 530 to 478 |
| `/blog/why-pilot-cars-are-important` | 97/95/100/100 | 96/100/100/100 | 2.5 s to 2.8 s | 92/95/100/100 | 100/100/100/100 | 0.178 to 0 | 384 to 331 |
| `/booking-policy` | 99/95/100/69 | 98/100/100/69 | 2.1 s to 2.3 s | 100/95/100/69 | 100/100/100/69 | 0.046 to 0 | 302 to 251 |
| `/terms` | 99/95/100/69 | 99/100/100/69 | 2.0 s to 2.3 s | 100/95/100/69 | 100/100/100/69 | 0.033 to 0 | 304 to 253 |
| `/privacy` | 98/95/100/69 | 97/100/100/69 | 2.2 s to 2.5 s | 100/95/100/69 | 100/100/100/69 | 0.032 to 0 | 308 to 244 |
| `/cookie-policy` | 99/95/100/69 | 98/100/100/69 | 2.1 s to 2.5 s | 100/95/100/69 | 100/100/100/69 | 0.031 to 0 | 303 to 251 |

**What improved:** Accessibility is 100 on every page (was 92 to 95). Desktop layout shift is 0 on every page (was up to 0.187), and desktop Performance is 100 everywhere. The homepage on mobile went from 84 to 96, with largest paint 4.3 s to 2.8 s and weight 788 KB to 436 KB. Every page is about 50 KB lighter.

**What got slightly worse:** on mobile, largest paint on text pages is 0.1 to 0.4 s slower and some Performance scores dropped 1 to 2 points (all still 90 or above). This is most likely the two self-hosted font files (69 KB together) that are now preloaded and compete with the page on Lighthouse's simulated slow phone connection. It is logged as I7 with a fix to try.

Notes:
- Legal pages score lower on SEO both before and after on purpose: they carry `noindex`, which Lighthouse counts as "blocked from indexing".
- The homepage Best Practices score is 96 only because the YouTube thumbnail is blocked in this test environment (see Limits).

## 4. Defect table

Severity: **P0** broken or wrong for visitors or search engines now. **P1** costs leads or rankings. **P2** quality and polish. **P3** nice to have or needs owner input.
Effort: S under 1 hour, M 1 to 4 hours, L more than 4 hours.
Status: Fixed (commit on branch), Partly, Open (needs owner input or later phase).

### I. Found during the audit (not in the brief)

| ID | Sev | Device | Page | File / selector | Evidence | Why it matters | Exact fix | Effort | Status |
|---|---|---|---|---|---|---|---|---|---|
| I1 | P0 | All | About, Services, Service Area, Careers, Contact, Blog, Home | `i18n.js` DOMContentLoaded handler | Before screenshots: About H1 renders "BIG LOADS. SAFE ROADS." and lead says "nationwide"; Services H1 becomes "Pilot Car Escort Services". PerformanceObserver: 0.18 CLS from the H1 and lead text being replaced | Visitors and Google see stale copy, including "nationwide". Layout jumps after load | Apply the dictionary only when Spanish is chosen; reload when switching back to English. Breadcrumbs no longer text-swapped | S | Fixed `06885d7` |
| I2 | P1 | Desktop | 14 pages | Google Fonts `<link>` | 0.11 to 0.19 desktop CLS remaining after I1, sources are text nodes when Oswald/Inter swap in | Layout jumps; a third-party request to Google on every page view | Self-host the two OFL fonts, preload them, drop Google from CSP, update privacy and cookie policies | S | Fixed `6684212` |
| I3 | P1 | All | All | `--red: #ed1f2b` | Lighthouse color-contrast: white on #ed1f2b is 4.34:1; red section tags and breadcrumbs on charcoal about 2.7:1; footer small text 4.2:1 | WCAG AA fail on every primary button | `--red: #d81b26` (5.0:1, visually the same), `--red-on-dark: #ff9ca1` for small red text on charcoal, footer text at 76% white | S | Fixed `d26e884` |
| I4 | P2 | All | Home | partner logos, `logo-header.png` | Partner logos up to 600x600 and 66 KB for a 200x120 tile, loaded eagerly; 53 KB PNG header logo | Mobile homepage weighed 788 KB | Resize logos to 2x tile size, lazy-load, WebP header and footer logos | S | Fixed `854b01b` |
| I5 | P2 | All | Privacy, Cookie policy | policy text | Said Google Maps is on Home (it is only on Contact), did not mention the YouTube thumbnail, described Google Fonts | Legal pages should match what the site loads | Updated both pages and their "Last updated" date. **Owner should review the wording.** | S | Fixed `6684212` |
| I7 | P3 | Mobile | Text pages | `<link rel=preload>` fonts in `<head>` | Mobile LCP 0.1 to 0.4 s slower after self-hosting fonts (table in section 3) | Small speed cost on slow phones; desktop and layout shift improved | Try: preload only Oswald (headings), subset Inter to the characters used, or use `font-display: optional` for body text. Re-run Lighthouse and keep whichever is fastest without bringing back layout shift | S | Open |
| I6 | P2 | All | Home | `script.js` hero loader | `tryHeroVideo()` references `hero-bg.mp4`, which does not exist (call already disabled) | Dead code | Left in place (harmless); remove in a later cleanup | S | Open |

### A. Homepage

| ID | Sev | Device | Page | File / selector | Evidence | Why it matters | Exact fix | Effort | Status |
|---|---|---|---|---|---|---|---|---|---|
| A1 | P1 | All | Home | `index.html` `<title>` | 71 characters: "Pilot Car Services Across the USA \| Oversize Load Escorts \| TCB Escorts" | Truncated in Google; "USA" implies AK and HI | "Pilot Car Services in 48 States \| TCB Escorts LLC" (49). Also shortened 4 other titles over 60 | S | Fixed `f49d693` |
| A2 | P1 | All | Home + i18n | H1, tagline, coverage H2, `i18n.js` | H1 "Pilot Car Services Across United States"; "Nationwide Coverage", "Nationwide Dispatch", "nationwide network" in i18n | Contradicts the 48 contiguous states fact | H1 "Pilot Car Services in the 48 Contiguous States"; every "nationwide" in EN and ES replaced with 48-state wording | S | Fixed `14a904c` |
| A3 | P1 | All | All | `<head>` | Only og:type/title/description/image on most pages, `twitter:card` only on home and blogs, none on legal pages; og:image was the square logo | Poor link previews in texts, Facebook, LinkedIn | Full og (site_name, locale, url, image 1200x630 with alt) and Twitter tags on every page; new share photo `og-tcb-escorts.jpg` | S | Fixed `f49d693` |
| A4 | P1 | All | All | every `href="x.html"` | Crawl of the baseline: every internal link returns 308 then 200 | One redirect per click, diluted link signals, `/index.html` duplicate | Root-relative clean links everywhere, 301 redirects for `/index`, `/index.html`, `/resources`, every `/blog-slug(.html)` | M | Fixed `949487f` |
| A5 | P1 | All | Home + 20 pages | hero and `.cta-band` buttons | Hero "Contact Us" to /contact; closing buttons "Message Us" (sms:) on 19 pages | Mixed CTAs; sms does nothing on most desktops | Primary "Get a Quote" (/contact#quote), secondary "Call Dispatch" (tel:) everywhere | S | Fixed `14a904c` |
| A6 | P1 | Desktop, tablet | All | `.site-header` | No phone number in the header at any width | Brokers on desktop want to call | Dispatch number in the header from 1180px, a Call Dispatch button in the mobile menu, and the sticky bar below 992px | S | Fixed `600482c` |
| A7 | P1 | Desktop | All | `a[href^="sms:"]` | 40+ sms: links incl. footer "Request Insurance & Credentials" and a floating "Text Us" bubble on desktop | Dead click on desktop | Insurance requests go to `/credentials-insurance#request` (email, office phone or quote form). Floating bubble removed. Text options kept only on Contact and inside guides as an extra | S | Fixed `14a904c`, `600482c` |
| A8 | P2 | All | Home, About, Services, Contact | credential lists | Credentials listed 4 times; About had two overlapping lists | Repetition, harder to update | One Credentials & Insurance page; Home shows a short summary with a link; About's second list removed | M | Fixed `3520de0`, `14a904c` |
| A9 | P3 | All | Home | stats, partner strip | "110+ Carrier & Broker Partners" next to 10 logos | Looks inconsistent | Strip now says "A few of the carriers and brokers we have escorted loads for." Owner to confirm 110+ and logo permissions | S | Partly |
| A10 | P2 | All | Home | `.partner-marquee` | Endless animation, pause only on mouse hover | WCAG 2.2.2 (moving content must be pausable) | Pause/Play button, pause on keyboard focus, still stops for reduced-motion users | S | Fixed `14a904c` |
| A11 | P1 | Mobile | Home | `#hero-bg-img` | Hero image had no src in HTML; `script.js` set it after load; LCP 4.3 s mobile | Slow first view, the biggest image found late | Real `<img>` with srcset (768, 1200, 1920), `fetchpriority="high"` and a preload | S | Fixed `14a904c` |
| A12 | P3 | All | Home | video facade | Facade already in place (thumbnail, youtube-nocookie on click). No VideoObject schema | Video rich results need `uploadDate`, which is not known here | Add VideoObject once the owner gives the YouTube upload date and a one-line description | S | Open (owner) |
| A13 | P2 | All | Nav | "Blog" to `resources.html` | Nav says Blog, page said "Resources & Guides", URL /resources, posts at /blog-slug | Mixed naming | Blog at `/blog`, posts at `/blog/<slug>`, H1 "Pilot Car Blog & Oversize Load Guides" | M | Fixed `949487f`, `3520de0` |
| A14 | P2 | All | All | footer | Footer order differed from nav (Careers before Blog), legal links ran together in one line with dots | Inconsistent, small tap targets | Footer follows nav order; legal links are a spaced list; "Cookie Settings" added as a list item | S | Fixed `600482c` |
| A15 | P3 | All | All | brand text | "TCB ESCORTS" (header), "TCB Escorts LLC" (footer), "TCB Escorts" (copy) | Minor inconsistency | Header "TCB Escorts" (CSS keeps caps), legal name "TCB Escorts LLC" in footer, schema and legal text | S | Fixed `600482c` |
| A16 | P3 | All | Home | section headings | "Pilot Car Services" H2 repeats the H1 topic; "All guides" link | Weak headings | Link now "All pilot car guides" | S | Partly |
| A17 | P2 | All | Home | steer card | "as the assignment requires" | Vague | "when the permit or the hauler calls for it" (EN and ES) | S | Fixed `14a904c` |
| A18 | P1 | All | Home, Services | `contact.html?position=X` | Service cards only linked to the form; no page per service | Nothing to rank for "high pole pilot car" etc. | 5 service pages at `/services/<slug>`; cards and Services page link to them; parameter links kept for the form | L | Fixed `3520de0` |
| A19 | P2 | All | Home | Who We Serve | 3 cards, no links | Dead end | "Request a quote" link on each | S | Fixed `14a904c` |
| A20 | P2 | All | Home | How It Works | 4 steps, no action | Dead end after the process explanation | Get a Quote + Call Dispatch under the steps | S | Fixed `14a904c` |
| A21 | P3 | All | Footer | social | Instagram only | Fewer trust signals | Add Google Business Profile, Facebook, LinkedIn links when the owner has them | S | Open (owner) |
| A22 | P3 | All | All | EN/ES | Spanish is JavaScript text swapping only; no Spanish URLs | Spanish cannot be indexed | Keep as a convenience for now. If Spanish search matters, build `/es/` pages with hreflang later | L | Open |
| A23 | P3 | All | Home | reviews | No reviews section | Reviews convert | Do not invent reviews. Collect Google reviews first, then show real ones with permission | M | Open (owner) |
| A24 | P2 | All | Home, service pages | `.faq-q` | No aria-controls; no FAQ schema | Screen readers; FAQ markup | aria-controls and type=button added by script; FAQPage JSON-LD built from the visible questions | S | Fixed `14a904c`, `b3b9383` |

### B. Mobile (checked on every page and every device listed)

| ID | Sev | Device | Page | File / selector | Evidence | Why it matters | Exact fix | Effort | Status |
|---|---|---|---|---|---|---|---|---|---|
| B1 | P1 | Phones, tablets | All | `.nav-toggle`, `.main-nav` | No aria-controls, Escape did nothing, focus stayed behind the menu, page scrolled behind it | Keyboard and screen reader users get lost | aria-controls, label toggles Open/Close menu, focus moves in and back, Tab stays inside, Escape closes, body scroll locked | S | Fixed `600482c` |
| B2 | Pass | All | All | `scrollWidth` | 0 of 231 page/device combinations wider than the screen | | No change | | Pass |
| B3 | Pass | Phones | Home | `.hero` | Hero fits; text readable at 320px | | No change | | Pass |
| B4 | P1 | Tablet, desktop | All | `.mobile-bar`, `.floating-sms` | Phones: 3-button bar (Call, Text, Quote). iPad portrait (810px): no bar and no header quote button, only a floating text bubble. Desktop: floating text bubble | One clear action bar is the brief; sms fails on desktop | One sticky bar, Call Dispatch + Get a Quote, shown up to 992px (phones and tablets). Bubble removed. Safe-area padding kept | S | Fixed `600482c` |
| B5 | Pass | All | All | cards | Cards stack cleanly at 320 to 412 | | No change | | Pass |
| B6 | P2 | All | Home | marquee | See A10 | | See A10 | | Fixed |
| B7 | Pass | All | Home | `.fleet-grid` | Gallery images have srcset and lazy loading | | No change | | Pass |
| B8 | Pass | All | Home, Contact, guides | FAQ | Opens and closes; closed answers hidden from screen readers | | aria-controls added (A24) | | Fixed |
| B9 | Pass | All | Contact, Careers | forms | Labels, required fields, autocomplete-safe, no overflow at 320 | | Insurance prefill added (`?request=insurance`) | | Pass |
| B10 | P2 | Phones | All | footer | "Service Area" and "Careers" ran together (two lists stacked with no gap); legal links 11.8px and close together | Mis-taps | Single two-column list with 14px+ row spacing; legal links spaced, padded | S | Fixed `600482c` |
| B11 | P2 | Desktop | All | `.floating-sms` | Floating bubble overlapped content and the cookie banner on desktop | Clutter | Removed (B4) | S | Fixed |
| B12 | P1 | Desktop | All | sms/tel | See A7 | | See A7 | | Fixed |
| B13 | P1 | Mobile | Home | LCP, weight | Mobile LCP 4.3 s, 788 KB | Slow on cellular | A11, I2, I4 | M | Fixed |
| B14 | Pass | iPhone | All | safe areas | Sticky bar uses `env(safe-area-inset-bottom)`; content padded under it | | Kept | | Pass |
| B15 | P1 | All | Home | `.hero-eyebrow` and red text | Red small text on photo and on charcoal below AA (I3) | Unreadable | Eyebrow is now white on a red tag; light red on dark (I3) | S | Fixed `14a904c`, `d26e884` |
| B16 | P3 | Phones | All | cookie banner | Banner covers the lower hero on first visit | Normal for consent, but large on 320px | Acceptable; it sits above the sticky bar. Could be made more compact later | S | Open |

### C. Other pages

| ID | Sev | Device | Page | File / selector | Evidence | Why it matters | Exact fix | Effort | Status |
|---|---|---|---|---|---|---|---|---|---|
| C1 | Pass | All | All | text | grep for "50 states", "all 50", "Alaska", "Hawaii", "nationwide": no coverage claims for AK or HI; Service Area says "We do not currently serve Alaska or Hawaii"; map has exactly 48 states | | "nationwide" removed (A2) | | Pass |
| C2 | Pass | All | About | logo | About uses the emblem logo in the footer and the main logo in the header as the brand guide asks | | No change | | Pass |
| C3 | P1 | All | About, Careers, Blog | H1 | "About TCB Escorts", "Join the TCB Escorts Network", "Resources & Guides" | No pilot car context | "About TCB Escorts, a Pilot Car Company in Jackson, MS"; "Pilot Car Driver Jobs: Join the TCB Escorts Network"; "Pilot Car Blog & Oversize Load Guides" | S | Fixed `3520de0` |
| C4 | P2 | All | 6 main pages, legal | JSON-LD | No JSON-LD on About, Services, Service Area, Contact, Careers, Blog index | Weaker rich results | BreadcrumbList on every inner page; see D | M | Fixed `b3b9383` |
| C5 | P2 | All | Inner pages | `.breadcrumb` | Plain text "Home / About" with no links | Not useful | Linked breadcrumb nav with `aria-current` | S | Fixed `b3b9383` |
| C6 | P2 | All | Contact | headings | Form title h3 directly under h1 | Heading order | Form title is h2 | S | Fixed `d26e884` |
| C7 | Pass | All | All | alt text | All content images have descriptive alt; decorative hero and duplicated marquee logos use empty alt | | No change | | Pass |
| C8 | Pass | All | All | internal links | After: 94 URLs crawled, 0 broken, 0 redirects | | | | Pass |
| C9 | P3 | All | Home, About, guides | external links | Evergreen Safety Council `https://www.esc.org/program/pilot-car`, FHWA, MDOT, UF T2 links could not be opened from this session | Brief flagged ESC as possibly broken | Homepage no longer links to ESC (credentials page names it without a link). **Owner: open the ESC link in a browser; if it is dead, send the current page and I will update it** | S | Open (owner) |
| C10 | P2 | All | none | 404 | No custom 404 page; Vercel default | Lost visitors | `404.html` with quote, call and key links, noindex | S | Fixed `3520de0` |
| C11 | Pass | All | All | orphans | Every page is linked from nav, footer, blog index or service pages | | | | Pass |

### D. Technical SEO

| ID | Sev | Device | Page | File / selector | Evidence | Why it matters | Exact fix | Effort | Status |
|---|---|---|---|---|---|---|---|---|---|
| D1 | P2 | n/a | sitemap.xml | | 17 URLs, `/resources` and `/blog-slug` URLs | Must list final URLs only | 23 indexable URLs at final paths, legal noindex pages left out, lastmod 2026-12-08 | S | Fixed `fcc7c6e` |
| D2 | Pass | n/a | robots.txt | | Allows all, lists sitemap | | No change | | Pass |
| D3 | P1 | n/a | Home | JSON-LD | One LocalBusiness with `areaServed: United States` | Says all 50 states | LocalBusiness with 48 State entries, two contact points, email, Instagram, logo, slogan; WebSite; FAQPage | M | Fixed `b3b9383` |
| D4 | Pass | n/a | All | NAP | Name, 4780 I-55 North, Jackson, MS 39211, (601) 633-9096 and (601) 612-0106 identical everywhere | | | | Pass |
| D5 | P1 | n/a | Several | "escort" alone | H1/H2 like "About TCB Escorts", "Ready to book your escort?" | "Escort" alone collides with unrelated searches | Every page title and H1 pairs the brand with "pilot car" or "oversize load"; remaining "TCB Escorts" uses are the brand name | S | Fixed |
| D6 | Pass | n/a | vercel.json | headers | CSP with hash, HSTS 2 years, nosniff, frame, referrer and permissions policies | | Fonts added with a 1-year immutable cache; Google Fonts removed from CSP | S | Fixed `6684212` |
| D7 | P3 | n/a | vercel.json | HSTS | No `includeSubDomains`/`preload` | Optional hardening | Only add after confirming every subdomain serves HTTPS | S | Open (owner) |
| D8 | Pass | n/a | All | consent | GA4 loads only after Accept; GPC treated as decline | | | | Pass |
| D9 | Pass | n/a | All | events | click_to_call, click_to_text, click_email, request_insurance_docs, generate_lead already tracked | | New buttons carry the same `data-track` names | S | Pass |
| D10 | P3 | n/a | Search Console | | Verification file present | | Owner: submit the new sitemap in Search Console after merge | S | Open (owner) |

### F. Design tokens and consistency

| ID | Sev | Device | Page | File / selector | Evidence | Why it matters | Exact fix | Effort | Status |
|---|---|---|---|---|---|---|---|---|---|
| F1 | P2 | All | All | `:root` | Red failed contrast (I3); no token for red on dark | Inconsistent fixes per section | `--red`, `--red-logo` (exact logo red, decorative), `--red-on-dark` tokens | S | Fixed |
| F2 | P3 | All | All | `style.css` | 2,800 lines with several "Round N" override layers (e.g. three `.floating-sms` rules, header colors redefined twice) | Hard to change safely | Later: consolidate the override layers into the base rules. Not done now to keep this change reviewable | L | Open |
| F3 | P3 | All | All | inline styles | `style="margin:14px 0 16px;"` on many paragraphs | Inconsistent spacing | Later: replace with spacing utility classes | M | Open |
| F4 | Note | All | All | header color | The brief says the header is a red bar. The live header is white (gray when scrolled over light sections) with the red logo | | **Owner: confirm which you want.** Not changed | | Open (owner) |

## 5. Keyword map

One main keyword per page, so pages do not compete with each other.

| URL | Primary keyword | Secondary keywords |
|---|---|---|
| `/` | pilot car services | oversize load escort, pilot car company, 48 states |
| `/services` | pilot car services for oversize loads | escort vehicle services, oversize load escorts |
| `/services/lead-pilot-car` | lead pilot car | front escort vehicle, lead escort |
| `/services/chase-pilot-car` | chase pilot car | rear escort vehicle, chase car |
| `/services/high-pole-pilot-car` | high pole pilot car | height pole escort, tall load escort |
| `/services/steer-escort` | steer escort | steerable trailer escort, steer car |
| `/services/route-survey` | oversize load route survey | route survey service, pre-trip route check |
| `/service-area` | pilot car service area | pilot cars 48 states, pilot car Mississippi |
| `/about` | pilot car company Jackson MS | Mississippi pilot car company |
| `/credentials-insurance` | pilot car insurance | certified pilot car, PEVO certified, certificate of insurance |
| `/contact` | pilot car quote | book a pilot car, pilot car dispatch |
| `/careers` | pilot car driver jobs | pilot car jobs, escort vehicle driver jobs |
| `/blog` | pilot car blog | oversize load guides |
| `/blog/what-is-a-pilot-car` | what is a pilot car | escort vehicle meaning |
| `/blog/why-pilot-cars-are-important` | why pilot cars are important | pilot car safety |
| `/blog/when-is-a-pilot-car-required` | when is a pilot car required | oversize load escort rules |
| `/blog/lead-vs-chase-pilot-car` | lead vs chase pilot car | front vs rear escort |
| `/blog/high-pole-pilot-car` | how a high pole pilot car works | height pole |
| `/blog/steer-escort-vehicle` | what is a steer escort | steering escort vehicle |
| `/blog/pilot-car-faq` | pilot car FAQ | pilot car questions |
| `/blog/pilot-car-requirements-certification-and-insurance` | pilot car requirements by state | pilot car certification, reciprocity |
| `/blog/pilot-car-route-planning-and-road-safety` | oversize load route planning | road safety oversize loads |
| `/blog/how-to-hire-a-pilot-car-company` | how to hire a pilot car company | choosing a pilot car company |
| Draft: `/blog/oversize-load-pilot-car-checklist` | oversize load pilot car checklist | pilot car quote details |
| Draft: `/blog/what-affects-pilot-car-pricing` | pilot car cost | pilot car rates, escort cost |

## 6. Content (section E)

**Done on the branch:**
- Five service pages (`service-*.html`, served at `/services/<slug>`), each with what the position does, when it is usually required, what to send, credentials, FAQs with FAQPage schema, links to the matching guides and to the other services, and a quote button that preselects the position.
- Credentials & Insurance page with one list of certifications and three ways to request a certificate of insurance (email, office phone, or with a quote, which prefills the message).

**Drafted, not published (in `audit/content-drafts/`):**
1. What to Send Your Pilot Car Company Before an Oversize Move
2. What Affects the Price of a Pilot Car? (no rates stated, on purpose)

**Twelve post ideas (in suggested order):**
1. What to send your pilot car company before an oversize move (drafted)
2. What affects the price of a pilot car (drafted)
3. Pilot car requirements in Mississippi: what the MDOT permit asks for
4. Wind blade and long load escorts: how steer and chase positions work together
5. How a route survey works, step by step
6. What a certificate of insurance is and how to request one for a load
7. Night and weekend travel limits for oversize loads, and how they affect escorts
8. Pilot car equipment: signs, lights, flags, radios and height poles
9. Escorting through work zones and city curfews
10. How brokers can book pilot cars faster (a one-page request template)
11. Reciprocity: which pilot car certifications are accepted across states
12. A day on a multi-state move with TCB Escorts (photos, with owner input)

**State pages: proposal, not built.** Pages like "Pilot Car Services in Texas" only help if each one has real, specific content (that state's permit office, escort triggers from the state's rules with a source link, certification and reciprocity notes, photos of TCB moves in that state). Fifty near-identical pages would be thin doorway pages and could hurt the whole site. Suggested start: Mississippi, Louisiana, Alabama, Texas and Tennessee, one at a time, each reviewed by the owner for accuracy.

## 7. Roadmap

| When | What |
|---|---|
| Now (this branch) | Review the preview, merge the PR, submit the sitemap in Search Console |
| Week 1 | Owner answers the "Needs input" list; add VideoObject; fix or remove any dead external links |
| Weeks 2 to 4 | Publish the two drafted posts after review; set up Google Business Profile and start asking customers for reviews |
| Month 2 | Mississippi state page; posts 3 to 6; add review highlights once real reviews exist |
| Month 3 | Consolidate `style.css` override layers (F2, F3); decide on real `/es/` Spanish pages (A22) |
| Ongoing | One post per month; check Search Console queries against the keyword map and adjust titles |

## 8. Needs input from owner

1. **Header color (F4):** the brief says a red header bar; the live site has a white header. Which do you want?
2. **External links (C9):** please open https://www.esc.org/program/pilot-car and the FHWA/MDOT links in the guides. Tell me any that are dead.
3. **"110+ Carrier & Broker Partners" (A9):** is that number current? Do you have permission to show each partner logo?
4. **Highlight video (A12):** the YouTube upload date and a one-sentence description, for video search results.
5. **Social and listings (A21):** Google Business Profile link, Facebook and LinkedIn pages if you have them.
6. **Reviews (A23):** do you have real customer reviews (Google, email, text) you are allowed to quote?
7. **Dispatch hours and typical response time:** not stated anywhere on the site. If you share them, they can go on Contact and in the business schema.
8. **Years in business and fleet:** optional trust facts for About (only if you want them published).
9. **Legal pages (I5):** please read the updated Third-Party Services paragraph in the Privacy Policy and Cookie Policy.
10. **Two draft posts:** review `audit/content-drafts/` and say publish, change or drop.
11. **Share image:** `og-tcb-escorts.jpg` (the two-van crew photo) now shows when the site is shared. Swap it if you prefer another photo.
12. **HSTS preload (D7):** only if every subdomain of tcbescorts.com uses HTTPS.

## 9. Before / after screenshots

- Before: `audit/screens/before/<page>__<device>.jpg`
- After: `audit/screens/after/<page>__<device>.jpg` (blog pages use `blog_<slug>`, service pages `services_<slug>`)
- All 11 sizes were captured and checked (`iphone-se`, `iphone-13`, `pixel-7`, `ipad-portrait`, `w320`, `w360`, `w390`, `w412`, `w768`, `w1024`, `w1440`); the measured metrics for every size are in `_metrics.json`. To keep the repo small, only four sizes are committed as images: `iphone-13`, `w320`, `ipad-portrait` and `w1440`, compressed to JPEG quality 55.
- In the full-page captures the footer emblem can look blank: it is lazy-loaded and the capture does not scroll. Checked separately in Chromium after scrolling: it loads and displays.
- Raw Lighthouse reports are gzipped JSON (`*.json.gz`); open with any Lighthouse viewer after unzipping.
- `audit/` and this report are listed in `.vercelignore`, so they are not published on tcbescorts.com.

## 10. Owner to-do list (plain language)

1. **Look at the preview.** Open the preview link in the pull request on your phone and computer. Check the homepage, one service page, the Credentials & Insurance page and the Contact form.
2. **Merge the pull request** when you are happy. Nothing goes live until you do.
3. **After it is live:** open www.tcbescorts.com/resources and check that it jumps to /blog. Open an old guide link, such as www.tcbescorts.com/blog-what-is-a-pilot-car, and check that it lands on the new /blog/ address.
4. **Google Search Console:** go to Sitemaps and submit `https://www.tcbescorts.com/sitemap.xml` again.
5. **Answer the 12 questions in section 8.** Short answers are fine. The most useful ones are the header color, dispatch hours and whether the "110+ partners" number is current.
6. **Read the two draft posts** in `audit/content-drafts/` and reply publish, change or drop.
7. **Read the updated Privacy Policy and Cookie Policy** paragraphs about fonts, the map and the video.
8. **Start collecting reviews.** Ask happy customers to leave a Google review. Once you have real reviews, they can go on the site.

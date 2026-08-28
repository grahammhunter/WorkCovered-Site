# Work Covered — flagship homepage: launch checklist and claim audit

Build: Gate Two, "The Lightwell" direction · 28 August 2026 · preview only (noindex, robots Disallow).
Nothing in this package may be deployed to workcovered.com without explicit approval.

## 1. Hero film assets (localise before launch)

All media is local under `assets/media/` — the site never references a generation URL.

| File | Notes | Status |
|---|---|---|
| `hero-desktop.mp4` (1920×1080, 15.0 s, H.264, 3.0 MB) | desktop hero film; seamless loop (last frame = first frame) | **in package** |
| `hero-desktop.webm` (VP9, 2.4 MB) | preferred where supported | in package |
| `hero-mobile.mp4` (1080×1920, 6 s, 0.3 MB) | separate mobile film | in package |
| `hero-mobile.webm` (0.2 MB) | | in package |
| `hero-poster-desktop.jpg` / `hero-poster-mobile.jpg` | poster paints first; replace with exports from the original stills for best quality (optional) | in package |
| `section-lightwell-2400.jpg/.webp`, `section-lightwell-1400.jpg/.webp` | "Three layers. One building." section render (AI-generated, same building as the film); served responsively | in package |
| `og.jpg` 1200×630 | | in package |

If a film file is ever missing the page shows the poster only — by design. The film only loads when the hero is on screen and never for reduced-motion or data-saver users.

## 2. Conversion — wiring owned by Work Covered

- The primary action "Book a working session" goes to `contact.html`. The form there is a **preview and does not submit**. Work Covered's developer will wire it to GoHighLevel (form embed or webhook). The exact steps are in an HTML comment directly above the `<form>` in `contact.html`; the preview notice, the "Not yet connected" status block and the placeholder submit handler in `assets/js/site.js` must be removed at the same time.
- Publish a verified email address and telephone number on `contact.html` ("Direct contact" card) once the company is registered.
- Decide whether the Book action should open a GHL calendar link rather than a form (both work with the current markup).

## 3. Facts still required from Work Covered

- Legal entity name, registered address, company number — **available after Companies House registration (expected early September 2026)**. Until then the footer, Privacy and Terms carry the label "company formation pending with Companies House"; replace that label (search for `formation pending`) with the registered details, and add them to the Organization schema.
- Contact email and telephone.
- Work Covered's own wording on AI-generated content (labelling policy and the Privacy page section). The hero carries a small "Film: AI-generated imagery" label as a starting point; Graham will place labels where appropriate.
- Governing law (England and Wales / Scotland) for Terms.
- Data providers used to run the business (email, CRM, telephony, hosting) and where they store data — for the Privacy page.
- Retention periods for enquiries.
- Whether privacy-conscious analytics will be used (none is included).
- Whether the "New Life Teeth" concept build is authorised for public display and the correct description of its status (it names a real-world clinic brand and clinician on the demonstration site; the homepage describes it only as a concept build without naming a client — confirm this is accurate).
- Whether "one senior partner works with you from the first conversation to the last test" is the true delivery model.
- Founder name and short biography, if a human close with a named person is wanted (none invented).

## 4. Claim audit — statements to verify before launch

Truth stance in this build: no testimonials, reviews, client logos, awards, results, response times, conversion figures, enquiry volumes, uptime, integration status, regulatory compliance or data-handling guarantees are claimed anywhere. Items below are the remaining statements that still need Work Covered's sign-off.

| Location | Statement | Why it needs checking |
|---|---|---|
| Hero, footer | "A design and business-systems partner for owner-led UK service businesses" | Positioning claim — confirm wording. |
| Footer, Privacy, Terms | "Work Covered — company formation pending with Companies House" | Temporary label at Graham's request; replace on registration. |
| One offer | Section render captioned "AI-generated render · not to scale" | Keep or reword the label to match the AI-content policy; the image is a concept of the building, not a real premises. |
| What changes | "Calls and web enquiries are answered the same careful way every time — including when the team … has gone home" | Implies out-of-hours coverage; depends on the assistant scope actually delivered. Keep only if that is standard. |
| One offer / Flow | "connected across your calendar, CRM, telephony, forms, email and SMS" | Lists channels Work Covered can integrate — confirm each is genuinely deliverable (GHL, Make, Retell, etc.). |
| Response | "never diagnoses, advises or replaces professional judgement" | A boundary promise — ensure assistant prompts and guardrails enforce it. |
| Demonstration Lab | "The quote form does not send or store information" (North Star) | Verified on the demo page copy; re-check after any demo change. |
| Demonstration Lab | Riverside capacity rule "eight service-category slots and one MOT lane per day" | Quoted from the demo; it says illustrative. Keep aligned if the demo changes. |
| Demonstration Lab | Riverside "scroll-controlled cinematic introduction" | The homepage does not credit any generation tool. Note: the Riverside demonstration page itself currently says "Cinematic sequence generated with Higgsfield" in its footer and intro — edit that page if the credit should go. |
| Demonstration Lab | New Life Teeth described as "concept build" | See facts above. |
| Interactive demo | Every stage labelled "Example" / "Example outcome"; footer states nothing is connected | Keep the labels if the copy is edited. |
| How we work | "One senior partner … no hand-off … the person who designs the journey is the person who connects it" | Delivery-model claim — confirm. |
| Fit | "Assistants here inform and route; they never diagnose or advise" | Regulated-sector boundary — confirm it matches the assistant configuration. |
| Privacy (draft) | "does not set advertising cookies", "does not run analytics", "do not use it to train AI models" | True for this build; revisit if analytics or any AI vendor with training rights is added. |
| Fonts | Self-hosted; no third-party requests | Done — the Privacy statement "does not make third-party requests for fonts" can be made if wanted. |
| Schema | Organization structured data | Add address/contact only once verified. |

## 5. Pre-launch technical checklist

Hosting: Hostinger VPS (static files; no GHL hosting). Suggested server settings: serve `site/` as the web root over HTTPS with HTTP/2; enable gzip or brotli for HTML/CSS/JS/SVG; long cache headers for `assets/` (immutable, versioned filenames if changed later) and short for HTML; correct MIME types for `.webm` (video/webm), `.mp4` (video/mp4) and `.svg` (image/svg+xml); `Accept-Ranges: bytes` on video so the browser can seek and buffer.

- [ ] Remove `<meta name="robots" content="noindex, nofollow">` from all four pages and replace `robots.txt` with an allow rule + `Sitemap:` line.
- [ ] Confirm canonical URLs and OG URLs match the live domain.
- [x] Four film files in `assets/media/`; verified muted, inline, looped, poster-first (headless Chromium, desktop and mobile).
- [ ] Optional: replace stitched posters with exports from the original stills.
- [ ] Connect the enquiry form / booking link; test a real submission end to end; confirm the success and failure states.
- [ ] Publish contact details.
- [ ] Legal review of Privacy and Terms; fill in the marked details.
- [x] Fonts self-hosted (`assets/fonts/`, Latin subsets, OFL — licences in `assets/fonts/LICENSES.txt`); no third-party requests remain.
- [ ] Add favicon PNG variants (32×32, 180×180 present as SVG + touch icon).
- [ ] Run Lighthouse on the deployed preview (performance, accessibility, best practices, SEO).
- [ ] Check the demonstration links open in a new tab and are current.

## 6. Proposed sitemap for the remaining pages (not built — no thin pages)

- `/` — Homepage (built)
- `/contact/` — Working sessions (built as contact.html)
- `/privacy/`, `/terms/` — legal (drafted)
- `/services/websites/` — Front: design and build (one substantive page, when there is a real process and examples to show)
- `/services/assistance/` — Response: voice and web assistants (scope, boundaries, what they will and will not do)
- `/services/automation/` — Flow: what gets connected and how it is agreed and tested
- `/demonstrations/` — Demonstration Lab index with annotated walkthroughs of each build
- `/about/` — Who is behind Work Covered (only with verified founder details)
- `/sectors/trades/`, `/sectors/professional-services/`, `/sectors/practices/` — later, one per sector only when a demonstration exists for it

## 7. Accessibility and responsive checks completed (local, headless Chromium)

- No horizontal overflow at 1920, 1440, 1024, 768, 390, 360 and 320 px on all four pages.
- Keyboard: skip link first in tab order and visible on focus; all controls native `<a>`/`<button>`; visible 2 px focus ring everywhere; stage tabs operable with arrow keys; mobile menu opens/closes with the button and Escape.
- Interactive demonstration: no auto-play, no sound, all copy in the DOM (no zero-opacity content), `aria-live` on the lanes.
- Reduced motion: film never loads, amber line drawn statically, no transitions.
- Data saver: film never loads.
- Film: `preload="none"`, loads only when the hero is on screen, pauses off-screen, pause/play control appears only once the film is actually playing; poster in the HTML paints first.
- Contrast: all text/ground token pairs ≥ 4.5:1 (checked programmatically after adjusting `--ink-3` and `--signal-deep`).
- Film: verified playing (WebM on Chromium) at 1440 and 390 px with the pause/play control appearing only once playing; loop point verified frame-accurate (the earlier 0.9 s jump-back tail was removed; the film now dissolves onto its own first frame).
- Section render: photographic `<img>` with descriptive alt; the amber path and numbered markers are an `aria-hidden` SVG overlay plus a real `<ol>` of the five stages (label pills over the image ≥ 961 px, a legend beneath it below that); 3:2 crop on phones; the draw-on animation is skipped under reduced motion.
- Contact form: submit shows "not yet connected"; never a success message.

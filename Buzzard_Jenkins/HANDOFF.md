# HANDOFF.md — Interactive Site Build Spec

Target: static SPA, deployed to Netlify. Single reader.

---

## 0. Decisions Locked

| # | Decision | Rationale |
|---|---|---|
| D1 | **Audience is one person: Scott.** Not a public resource, not SEO'd, not a blog. | Voice is fraternal, not clinical. No disclaimers-as-liability-shield. |
| D2 | **Start with generative SVG for all head rendering.** No photographs of Scott in v1. | Using his own photos as a "before" state is a landmine. Revisit only if SVG proves insufficient during iteration. |
| D3 | **Include a medication module (M10), specified in `M10_ADDENDUM.md`.** | Scott is against oral medication because friends had bad experiences. That is a legitimate input, not an irrational one. The module's job is to translate headline numbers into what they actually mean for one person — **not to persuade.** See `M10_ADDENDUM.md` for binding tone rules. |
| D4 | **No analytics, no tracking, no forms, no backend.** | It's a gift, not a funnel. Also removes all Netlify env/secret complexity. |

---

## 1. Project Brief

**One-line:** An interactive field manual that shows a Norwood 3.5 diffuse thinner why his current haircut is working against him, and hands him the tools to take over.

**The thesis the site must prove, not assert:**
> The "ring of fire" is not caused by hair loss. It is caused by *contrast* — dense sides framing a sparse top. It is a haircut problem, and it is fixable today, for free, with a pair of clippers.

**Why this drives the architecture:** the user must be able to *manipulate the contrast variable and watch the ring of fire appear and disappear.* If he only reads that sentence, it's another article. If he drags a slider and watches it happen, it's a discovery he made himself. Everything else on the site is downstream of that one interaction.

**Emotional constraint (non-negotiable):**
- Never pitying. Banned vocabulary listed in `CLAUDE.md`.
- Never a before/after shame frame.
- Register: *a well-engineered tool handed to a competent adult.* Closer to a rifle manual than a WebMD page.
- The word "balding" appears sparingly and neutrally. The word "confidence" appears **zero times.** Confidence is the output; naming it is the fastest way to destroy it.

---

## 2. Stack

```
Vite 5 + React 18 + TypeScript
Tailwind CSS v3 (custom token layer — see §6)
Framer Motion (all animation)
Zustand (small global store — sim state, progress, kit)
localStorage persistence (progress + kit + last-buzz only; no PII)
No router — single scroll page, a few modal/drawer states.
No backend. No API calls. Self-hosted fonts (no Google Fonts request).
```

**Explicitly not using:** Next.js (no SSR need, adds Netlify config surface), any component library (shadcn/MUI will make this look like every other AI-built site — see §6 anti-patterns), any charting library (all visualization is hand-built SVG).

**Read first:** the `frontend-design` skill, before writing any component. §6 is binding, not suggestive.

---

## 3. Content Source of Truth

The research playbook is committed at `content/playbook.md`. **All factual claims, guard numbers, study citations, prices, and protocols must be sourced from it** (or from `M10_ADDENDUM.md` for medication figures). Do not invent numbers. Do not add interventions not in the playbook. If a component needs a fact neither document contains, leave `// TODO(sam): fact needed` and surface it in the final report.

Structured content lives in typed TS data files, hand-transcribed from the playbook:

```
/src/data/guards.ts        — clipper guard ladder: guard #, mm, visual read
/src/data/interventions.ts — every non-med treatment, graded
/src/data/buzzSteps.ts     — the self-buzz walkthrough, step by step
/src/data/kit.ts           — equipment, prices, tier
/src/data/evidence.ts      — the studies, for the citation drawers
/src/data/medication.ts    — M10 figures, from M10_ADDENDUM.md
```

---

## 4. The Modules

**Ten modules.** Ordered as a scroll narrative. Each is roughly full-viewport. **The site opens on the simulator, not on a hero paragraph** — the interaction *is* the argument, so it goes first.

Order: M1 → M2 → M3 → M4 → M5 → M6 → **M10** → M7 → M8 → M9.

(M10 is numbered 10 but placed seventh, deliberately buried. See `M10_ADDENDUM.md`.)

---

### M1 — THE CONTRAST ENGINE (hero, load-bearing, build first)

The centrepiece. If only one module ships, it's this one.

**What it is:** a generative SVG head, front-three-quarter view, rendered as a *density field* — thousands of small follicle marks whose density varies by scalp zone. Two sliders:

- `SIDES` — guard 0 to 6
- `TOP` — guard 0 to 6

**Rendering model:**
- Zones: `frontal`, `midScalp`, `crown`, `temporalLeft`, `temporalRight`, `occipital`, `nape`.
- Each zone has a fixed `nativeDensity` (0–1) representing Norwood 3.5: sides/back ≈ 0.95, frontal ≈ 0.55, midScalp ≈ 0.35, crown ≈ 0.30.
- `visualWeight` of a zone = `f(nativeDensity, guardLength)`. Longer guard on a **low**-density zone = *more* visible scalp (hairs spread apart, light gets through). Longer guard on a **high**-density zone = more visual mass. Short guard everywhere = all zones converge toward a uniform stubble read.

```ts
visualWeight = nativeDensity * coverageFactor(guardMm, nativeDensity)
// coverageFactor DROPS with length when density is low  (see-through)
// coverageFactor RISES with length when density is high (mass)
```

This function is the mathematical heart of the site. **Build and verify it in isolation before drawing a pixel** (see `CLAUDE.md`).

**The Contrast Score:** a single prominent readout, 0–100. Computed as the *gradient* between side/back zones and top/crown zones. This is the number the user is optimizing.

- `CURRENT` preset (`SIDES 1, TOP 4` — the tight fade with length left on top, i.e. what he does now) → **~85.** Label it flatly: `HIGH CONTRAST`. Not cruelly.
- `#2 UNIFORM` → **~12.** `LOW CONTRAST`.
- He drags his current cut into the target cut and watches the ring dissolve. That is the entire pitch of the site, delivered in four seconds.

**Preset buttons:** `CURRENT` · `#2 UNIFORM` · `#2/#1.5 LOW TAPER` · `#1 UNIFORM` · `#0.5`. Clicking animates sliders and head. Each shows its resulting score.

**Do not** put a "recommended" star on any preset. Let him find it. The score does the arguing.

**Motion:** follicle marks must *interpolate*, not re-render. Framer Motion on the SVG, staggered by zone. Should read as the head breathing between states, not flickering.

---

### M2 — THE LADDER

Guard ladder, #6 down to #0.5, as a horizontal scroll-snap rail. Each rung:
- Guard number, mm, inches
- A zoomed SVG swatch of what that length *reads like on a low-density zone* — the point being that a #4 on a thin crown is see-through and a #1 is not
- One line of verdict from the playbook

**Interaction:** clicking a rung sets the Contrast Engine to uniform-at-that-length and scrolls up to show the score. Modules talk via the Zustand store.

---

### M3 — THE PROCEDURE

The "he could actually do this himself" module. Must feel *easy* — the behavioural goal is lowering activation energy.

**Layout:** left = step list (vertical, numbered, checkable). Right = rotatable SVG head diagram annotating the current step.

Steps:
1. Dry, clean hair. Map the scalp by hand (moles, bumps).
2. Start one guard **longer** than target.
3. Quadrant the head.
4. Cut against the grain — diagram shows **animated directional arrows per zone** (top: front→back; sides: bottom→up; back: upward).
5. Overlap each pass ~40%.
6. Cross-hatch — second pass rotated 90°. Diagram animates the two pass directions layering.
7. **The nape.** Animate the scoop/flick-out motion as a curve. Toggle showing the *wrong* version (hard blocked line) against the *right* version (taper).
8. Ears.
9. Check by feel, against the grain.

**Each step carries a `difficulty` flag** (`trivial` / `care` / `the hard bit`). Only step 7 is "the hard bit." Make this visible — knowing there is exactly ONE thing to be nervous about is far less intimidating than nine unranked steps.

**Progress persists to localStorage.** He should be able to have this open on his phone, mid-buzz, checking steps off.

**The mirror problem:** inline sub-widget showing two-mirror geometry (wall mirror + handheld) as a top-down diagram with sightlines. Plus the honest line: the back is done largely by feel, and a uniform buzz is forgiving precisely because there's nothing to blend.

---

### M4 — THE CLOCK

Growth is ~0.5mm/week.

- Set a guard → see the head render (reusing M1's engine) at **day 0 / 3 / 7 / 14 / 21.**
- The contrast score climbs over time as low-density zones start showing through again. This is the argument for re-buzzing on a rhythm — and therefore for owning the clippers rather than waiting on a barber.
- A "last buzz" date picker → live "you are here" marker plus a next-buzz recommendation.
- Persist `lastBuzz` to localStorage. On return visits the site greets him with where he is on the clock.

**This is both the retention mechanic and the psychological payload: agency, ritual, control.** It converts a thing happening *to* him into a thing he *runs.*

---

### M5 — THE COLOR PROBLEM

Two color pickers: `HAIR` and `SCALP`. Pre-seeded to his values (fair scalp, dirty blond).

- Compute and display a perceptual contrast delta — CIE ΔE2000 in Lab space. **Write it by hand (~40 lines). No dependency.**
- Render a magnified patch of scalp-with-sparse-hair using both colors so the effect is *visible*, not merely numeric.
- Presets: `NATURAL (current)` · `DYED DARK` · `LIGHTENED`.
- Dragging hair toward dark **spikes the delta and visibly worsens the patch.** Kills the "dye it dark to look thicker" instinct without an argument.
- Callout: dirty-blond on fair skin is already a structural advantage. He should not fight it. One of the few places the site is permitted to be openly encouraging.

---

### M6 — THE EVIDENCE TABLE

Every non-med intervention from the playbook. Sortable, filterable.

Columns: `INTERVENTION` · `EVIDENCE GRADE` (A/B/C/F) · `COST` · `EFFORT` · `VERDICT`
Filters: `DO THIS` / `OPTIONAL` / `SKIP`

Must be **brutally honest**: biotin graded F, labelled SKIP. Laser caps C-grade, poor cost-efficiency. Hair fibers carry a specific "will run under a sweat load" warning flagged for an athlete. Ketoconazole, scalp massage, and correcting genuine bloodwork deficiencies sit in the A/B tier.

Each row expands to a drawer with the real citation: study, year, journal, n, effect size, caveat. **The honesty is the feature** — it's what makes the DO-THIS rows credible.

**Persistent banner above the table:** none of this regrows a Norwood 3.5. The ceiling is slowing progression and improving the hair that's already there. The haircut is doing 90% of the work. State it plainly, once.

---

### M10 — THE NUMBERS

**Full spec in `M10_ADDENDUM.md`. Read it before building. The tone rules there are binding.**

Placed here, between M6 and M7. Collapsed by default behind a single quiet line: `THE NUMBERS →`. Not autoplayed, not scroll-triggered. He has to choose to open it. That choice is the point.

---

### M7 — THE KIT

Checklist → running total. Two tiers: `STARTER` (~$100 — clippers, guards, cape) and `FULL` (~$180 — adds T-outliner, mirror, ketoconazole shampoo, matte SPF).

Checkbox state persists. Each item: what it is, why it's on the list, price, one spec note from the playbook (rotary vs magnetic motor, corded vs cordless).

**Not an affiliate build. No outbound retailer links.** Product names only.

---

### M8 — THE LIGHT

Small, high-leverage. Light-angle slider on the same SVG head.

- Drag the light source from **overhead** → **front** → **slightly below.**
- Overhead: crown lights up, scalp shows through, head looks worst. Front: even, kind, thinning largely disappears.
- Pair with a **matte vs shiny scalp** toggle — shine catches highlights and exaggerates every contour.

Five-second module that permanently changes how he stands in a room and how he takes a photo. Best impact-to-build-cost ratio on the site.

---

### M9 — THE CASE

The only text-heavy section. Quiet, typographically confident, no interaction.

- **Mannes (2013):** shaved heads read as more dominant, roughly an inch taller, perceived able to bench ~13% more. Include the honest caveat — shaved rates *below* a full head of hair on attractiveness. The relevant comparison isn't shaved-vs-full. It's **owned vs disguised.** Owned wins.
- **Kranz (2011):** acceptance-based coping correlates with *lower* distress; avoidance and compensation with *higher* — and the effect strengthens, not weakens, as hair loss advances.
- **Cash (1992):** distress runs highest in young men with early onset. Which is a way of saying: this is a normal response, not a character flaw.

**Tone rules, strictly:** no second-person imperatives. No "you should feel." Present the findings, let them sit, get out. The reader is smart; he'll do the inference himself and it will land harder than if we do it for him.

**End the site here.** No CTA. No summary. The last thing on the page should be a citation. Let it end like a document, not a pep talk.

---

## 5. State Shape

```ts
interface State {
  sim:   { topGuard: number; sideGuard: number; lightAngle: number; matte: boolean }
  color: { hair: Lab; scalp: Lab }
  progress: { completedSteps: string[] }                      // persisted
  kit:      { checked: string[]; tier: 'starter' | 'full' }   // persisted
  lastBuzz: string | null                                     // persisted, ISO date
}
```

Persist only `progress`, `kit`, `lastBuzz`. Namespace the localStorage key. Handle absent/corrupt state gracefully — a first-time visitor must never see a crash.

---

## 6. Design Direction

**Reference register:** technical instrument panel, athletic performance data, editorial print. Precision typography, restrained palette, generous negative space, genuine hierarchy.

**Do NOT build:** a wellness site. A pharma landing page. A shadcn card grid. Rounded-2xl everything with soft shadows and a purple-to-blue gradient hero. Stock imagery. Emoji. Inspirational quotes.

**Palette:** near-black ground, off-white type, one signal accent used *only* for live interactive values (the contrast score, the active guard). Desaturate everything else so the eye is always pulled to the number the user is changing. Closer to a rangefinder readout than a health app.

**Type:** self-hosted. Tight technical sans (Inter Tight, Söhne, or similar) for UI; a characterful display face for section numerals and the contrast score — that's where the site earns its personality. **Tabular numerals mandatory** so live values don't jitter.

**Motion:** everything eased, nothing bouncy. The head interpolation is the signature moment — spend disproportionate effort there. Respect `prefers-reduced-motion`.

**Mobile-first, hard requirement.** He will open this on his phone. The Contrast Engine must be fully usable one-thumbed at 390px. Test at 390×844 before anything else.

---

## 7. Accessibility & Performance

- Keyboard-operable sliders, real `<label>` elements, ARIA live region on the contrast score.
- The visualization is decorative SVG — the argument must survive as text for a screen reader. Every module needs a text equivalent.
- Budget: < 200KB JS gzipped. No single dependency over 30KB. Lighthouse ≥ 95 across the board.
- The follicle field is thousands of SVG nodes — profile it. If it drops frames on mobile, move the density field to a single `<canvas>` and keep the head outline as SVG on top. **Do not ship something that stutters**; a janky simulator undermines the credibility of the entire argument.

---

## 8. Netlify Deploy

```toml
# netlify.toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

No env vars. No functions. No forms. No edge handlers. Node 20. Add a `_headers` file with strict CSP (`default-src 'self'`) — there are zero third-party requests, so this should be a genuinely sealed static bundle.

Deliverable: builds clean from `npm ci && npm run build`; `netlify deploy --prod` works from a cold clone.

---

## 9. Naming

The local working folder is `Buzzard_Jenkins`. **That is a private joke between me and myself. It must not appear in the deployed URL, the page title, the browser tab, the repo name if the repo is ever visible to him, or anywhere else Scott can see.** A buzzard is a bald bird. On a site whose entire design constraint is "never make him the punchline," that name showing up would undo the work.

Display title candidates:
- `LOW CONTRAST` — my pick. Names the *solution*, not the problem. Cryptic enough to intrigue rather than diagnose.
- `THE RESET`
- `GUARD` (clipper guard / guarded)

Netlify site name: something neutral. Ship with a placeholder that's trivial to swap in one file.

---

## 10. Definition of Done

1. **M1 works and is convincing** — dragging from `CURRENT` to `#2 UNIFORM` visibly dissolves the ring of fire and the score drops from ~85 to ~12. If this single interaction isn't persuasive, nothing else matters. Get it right before building anything else.
2. All ten modules built, mobile-first, no jank.
3. Every fact traceable to `content/playbook.md` or `M10_ADDENDUM.md`. Zero invented numbers.
4. `progress`, `kit`, and `lastBuzz` persist across sessions.
5. Zero instances of the banned vocabulary (`CLAUDE.md` rule 2). Grep before shipping.
6. Zero photographs. Zero tracking. **M10 present and compliant with its tone rules** — reads as reference, never as advocacy.
7. Nothing Scott can see references "Buzzard."
8. Deploys clean to Netlify from a cold clone.

---

## 11. Note on Sensitivity

The reader is my brother. Norwood 3.5, early twenties, college athlete, and he admitted recently — for the first time — that it's been eating at him.

He will open this link once, with his guard up. The first ten seconds decide whether he reads the rest.

So: **no sympathy in the copy.** Sympathy confirms there's something to be sympathetic about. The posture is *this is a solvable engineering problem and here are the instruments.* Competence is the kindness here. Build it like you're handing a good tool to someone more than capable of using it.

# CLAUDE.md

Project memory. These constraints are binding on every session and must survive context compaction. Re-read before any copy or component work.

## What this is

A single-page interactive site built for one reader: my brother Scott, 22, college basketball player, Norwood 3.5 diffuse thinning. He will open the link once, with his guard up. The first ten seconds decide whether he reads the rest.

- Full spec: `HANDOFF.md`
- Medication module spec: `M10_ADDENDUM.md`
- Factual source of truth: `content/playbook.md`

Read all four before writing anything.

## Hard rules

1. **Never invent a number.** Every guard size, mm value, price, percentage, study figure, and effect size must trace to `content/playbook.md` or `M10_ADDENDUM.md`. If a component needs a fact that isn't there, stop and leave `// TODO(sam): fact needed` — do not estimate, do not approximate, do not fill from general knowledge. Plausible-sounding invented numbers are the single worst failure mode on this project, because they are invisible.

2. **Banned vocabulary.** Grep before every commit:
   `sufferer` `victim` `combat` `fight` `battle` `struggle` `journey` `cope` `coping` `confidence` `confident` `don't worry` `you've got this`
   Also banned: emoji, exclamation marks in body copy, inspirational quotes, stock imagery of any kind.

3. **No photographs.** All head rendering is generative SVG. Never render, request, or reference a photo of Scott.

4. **No sympathy in the copy.** Sympathy confirms there is something to be sympathetic about. The register is a well-engineered tool handed to a competent adult. Competence is the kindness here.

5. **M10 (medication) never recommends taking anything.** Not once, not implicitly. It presents numbers and affirms that declining is rational. If a copy draft reads as advocacy, it is wrong. See `M10_ADDENDUM.md` for binding tone rules.

6. **No tracking, no analytics, no forms, no backend, no third-party requests.** The bundle should be sealed. CSP `default-src 'self'`.

7. **Nothing in the deployed site, the URL, the page title, or the browser tab may make a joke at Scott's expense.** The local folder is named `Buzzard_Jenkins`. That name is for me, not him. It must never appear in anything he can see.

## The thesis

The "ring of fire" is not caused by hair loss. It is caused by **contrast** — dense sides framing a sparse top. It is a haircut problem, fixable tonight, for free.

The site must let him *prove this to himself* by manipulating the variable. It must never simply tell him.

## The one function that matters

`coverageFactor(guardMm, nativeDensity)` in the Contrast Engine encodes a counterintuitive fact: **more length on a low-density zone makes the scalp MORE visible, not less** (hairs spread apart, light gets through), while more length on a high-density zone adds mass.

If the sign on that term is wrong, the simulator will quietly argue the opposite of the truth and still look fine doing it.

**Build and verify this function in isolation before drawing a single pixel.** Print a table of `visualWeight` across guards 0–6 at densities 0.30 and 0.95, and confirm the curves diverge in opposite directions.

## Build order (gated — do not skip ahead)

1. `coverageFactor` + printed verification table. **Stop. Show me.**
2. M1 Contrast Engine, standalone, mobile viewport (390×844).
3. Screenshot-verify: `CURRENT` (sides 1 / top 4, score ~85) → `#2 UNIFORM` (score ~12) must *visibly dissolve the ring*. **Stop. Show me.** If it isn't persuasive, nothing else matters — fix it before proceeding.
4. Everything else.

## Definition of done

See `HANDOFF.md` §10. The gate is M1. If M1 isn't convincing, cut modules rather than ship ten mediocre widgets.

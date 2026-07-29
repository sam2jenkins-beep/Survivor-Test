import type { Source } from './types'

// M10 figures, transcribed verbatim from M10_ADDENDUM.md. Every number here is
// sourced ('m10'); nothing is estimated. This module's job (per the addendum) is
// to translate headline framing into absolute framing and then get out of the
// way. It never recommends taking anything.

export interface DotTrial {
  id: string
  label: string
  n: string
  placeboPct: number
  finPct: number
  attributable: string // e.g. "~2 in 100"
  placeboDots: number // absolute red dots on the placebo array (rounded)
  finDots: number // absolute red dots on the finasteride array (rounded)
}

// Sub-module 10a — the dot grid. Source data, exact figures, cited in the drawer.
export const DOT_TRIALS: DotTrial[] = [
  {
    id: 'kaufman',
    label: 'Kaufman 1998',
    n: 'n=1,553, 1yr',
    placeboPct: 2.2,
    finPct: 4.2,
    attributable: '~2 in 100',
    placeboDots: 2,
    finDots: 4,
  },
  {
    id: 'merck',
    label: 'Merck Phase III',
    n: 'n=1,879, 1yr',
    placeboPct: 2.1,
    finPct: 3.8,
    attributable: '~1.7 in 100',
    placeboDots: 2,
    finDots: 4,
  },
  {
    id: 'meta',
    label: 'Meta-analysis, 15 RCTs',
    n: 'n=4,495',
    placeboPct: 3.05,
    finPct: 5.31,
    attributable: '~2.3 in 100',
    placeboDots: 3,
    finDots: 5,
  },
]

// The headline relative risk, from the 2019 Acta Derm Venereol meta-analysis.
export const RELATIVE_HEADLINE = '66% INCREASED RISK OF SEXUAL DYSFUNCTION'
export const RELATIVE_DETAIL = 'RR 1.66, 95% CI 1.20–2.30'

// Sub-module 10b — the nocebo (Mondaini et al., 2007, J Sex Med 4:1708–1712).
// 120 men with BPH, finasteride, blinded. The only variable: whether they were
// told about sexual side effects beforehand.
export interface NoceboRow {
  effect: string
  notInformed: number
  informed: number
  emphasize?: boolean
}

export const NOCEBO_ROWS: NoceboRow[] = [
  { effect: 'Erectile dysfunction', notInformed: 9.6, informed: 30.9 },
  { effect: 'Decreased libido', notInformed: 7.7, informed: 23.6 },
  { effect: 'Ejaculation disorder', notInformed: 5.7, informed: 16.3 },
  { effect: 'Any sexual side effect', notInformed: 14.3, informed: 43.6, emphasize: true },
]

// Sub-module 10c — the route (Piraccini et al., 2022, JEADV). Phase III RCT,
// topical finasteride 0.25% spray.
export interface RouteRow {
  metric: string
  oral: string
  topical: string
}

export const ROUTE_ROWS: RouteRow[] = [
  { metric: 'Hair count change vs placebo (24wk)', oral: '—', topical: '+20.2 vs +6.7 hairs (p<0.001)' },
  { metric: 'Serum DHT reduction', oral: '55.6%', topical: '34.5%' },
  { metric: 'Peak plasma concentration', oral: 'baseline', topical: '>100× lower' },
  {
    metric: 'Adverse event profile',
    oral: 'elevated vs placebo',
    topical: 'not meaningfully different from placebo',
  },
]

// Sub-module 10d — what the numbers don't settle. Non-interactive.
export const UNSETTLED: string[] = [
  'Persistence. The PLESS trial found ~50% of finasteride users whose sexual side effects appeared saw them resolve after stopping — but 41% of the placebo group also failed to resolve. The persistence signal is real, contested, and not cleanly separable from base rates.',
  '"Post-finasteride syndrome" research is heavily confounded by self-selection: many cohorts are recruited from online communities of men who already believe they were harmed. That does not make them wrong. It does make the incidence rate unknowable from that data.',
  'The average risk is small and mostly reversible. The tail risk is poorly characterized. Anyone who tells you either "it’s completely safe" or "it will ruin you" is going past what the evidence supports.',
]

// The closing line of M10, written close to the addendum text. No CTA follows it.
export const CLOSING =
  'None of this is an argument that you should take anything. The haircut does most of the work either way, and it does it tonight, for free, with no molecule involved. This module exists because you deserve to make the call on the real numbers rather than on a headline — and because "no" is a completely defensible answer to a real, if small, risk. It’s your body and your call. The rest of the site doesn’t care what you decide.'

export interface MedSource {
  id: string
  text: string
  source: Source
}

// Sources for the citation drawers (from the addendum).
export const MED_SOURCES: MedSource[] = [
  {
    id: 'kaufman',
    text: 'Kaufman KD et al. Finasteride in the treatment of men with androgenetic alopecia. J Am Acad Dermatol 1998;39:578–589.',
    source: 'm10',
  },
  {
    id: 'gupta',
    text: 'Gupta AK et al. Adverse sexual effects of finasteride/dutasteride for male AGA: systematic review and meta-analysis. Acta Derm Venereol 2019. 15 RCTs, n=4,495. RR 1.66 (95% CI 1.20–2.30).',
    source: 'm10',
  },
  {
    id: 'mondaini',
    text: 'Mondaini N et al. Finasteride 5mg and sexual side effects: how many of these are related to a nocebo phenomenon? J Sex Med 2007;4:1708–1712. (5mg finasteride in BPH patients, not 1mg for hair loss.)',
    source: 'm10',
  },
  {
    id: 'piraccini',
    text: 'Piraccini BM et al. Efficacy and safety of topical finasteride spray solution for male AGA: a phase III, randomized, controlled clinical trial. JEADV 2022.',
    source: 'm10',
  },
  {
    id: 'pless',
    text: 'PLESS trial (finasteride 5mg, BPH) — persistence-after-discontinuation data.',
    source: 'm10',
  },
]

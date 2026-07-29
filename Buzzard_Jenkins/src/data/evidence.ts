import type { Source } from './types'

// Non-medication interventions, graded, from playbook Part 4 (and fibers from
// Part 3). The scale is B/C/F: the playbook's highest actual grade is B, so there
// is no A row and none is invented. The honesty is the feature; it is what makes
// the DO-THIS rows credible. Every figure traces to the playbook.

export type Grade = 'B' | 'C' | 'F'
export type Verdict = 'DO THIS' | 'OPTIONAL' | 'SKIP'

export interface Citation {
  study: string
  year: number
  journal?: string
  n?: string
  effect: string
  caveat: string
}

export interface Intervention {
  id: string
  name: string
  grade: Grade
  verdict: Verdict
  cost: string
  effort: string
  line: string
  citation: Citation
  source: Source
}

export const VERDICT_FOR: Record<Grade, Verdict> = { B: 'DO THIS', C: 'OPTIONAL', F: 'SKIP' }

export const INTERVENTIONS: Intervention[] = [
  {
    id: 'ketoconazole',
    name: 'Ketoconazole shampoo',
    grade: 'B',
    verdict: 'DO THIS',
    cost: '~$15',
    effort: 'low',
    line: 'Best-supported topical here. Mild anti-androgen and anti-inflammatory; also controls the dandruff that makes thinning look worse. Roughly 20% as effective as finasteride, normally used as an adjunct.',
    citation: {
      study: 'Piérard-Franchimont et al. (also Khandpur et al., 2002)',
      year: 1998,
      journal: 'Dermatology',
      effect: 'Improved density, follicle size and anagen ratio almost similarly to 2% minoxidil. Protocol: 2–3×/week, leave on 3–5 min.',
      caveat: 'An adjunct, not a standalone regrowth agent. Legitimate, cheap, safe.',
    },
    source: 'playbook',
  },
  {
    id: 'massage',
    name: 'Scalp massage',
    grade: 'B',
    verdict: 'DO THIS',
    cost: 'free',
    effort: '4 min/day',
    line: 'Mechanical stretching of dermal papilla cells. Small evidence base but free and safe.',
    citation: {
      study: 'Koyama et al. (and English & Barazesh, 2019)',
      year: 2016,
      journal: 'Eplasty',
      n: '9 men',
      effect: 'Shaft diameter 0.085 → 0.092 mm over 24 weeks (~8%). A separate 340-person survey reported 68.9% stabilization or regrowth with twice-daily massage.',
      caveat: 'Small n; the survey is observational and self-reported.',
    },
    source: 'playbook',
  },
  {
    id: 'bloodwork',
    name: 'Fix real nutrient deficiencies',
    grade: 'B',
    verdict: 'DO THIS',
    cost: 'bloodwork',
    effort: 'low',
    line: 'Iron/ferritin, vitamin D and zinc deficiencies drive diffuse shedding. Endurance and impact athletes lose iron, and an energy deficit can trigger shedding on its own.',
    citation: {
      study: 'Clinical guidance (telogen effluvium and micronutrients)',
      year: 0,
      effect: 'Common clinical target is ferritin above ~70 ng/mL for shedding. Get ferritin, vitamin D, zinc, CBC, thyroid.',
      caveat: 'Supplement only what is low. Ensure protein and calories are not in chronic deficit.',
    },
    source: 'playbook',
  },
  {
    id: 'rosemary',
    name: 'Rosemary oil',
    grade: 'C',
    verdict: 'OPTIONAL',
    cost: '~$12',
    effort: 'low',
    line: 'Cheap, low-risk, mild plausible benefit. Not a miracle.',
    citation: {
      study: 'Panahi et al.',
      year: 2015,
      journal: 'Skinmed',
      n: '100 men',
      effect: 'Hair count gain over 6 months statistically similar to 2% minoxidil, with less scalp itching.',
      caveat: 'Single small study; compared against the weaker 2% (not 5%) minoxidil; no true placebo arm; must be diluted in a carrier.',
    },
    source: 'playbook',
  },
  {
    id: 'pumpkin',
    name: 'Pumpkin seed oil (oral)',
    grade: 'C',
    verdict: 'OPTIONAL',
    cost: '~$20/mo',
    effort: 'low',
    line: 'One promising trial, possibly overstated.',
    citation: {
      study: 'Cho et al.',
      year: 2014,
      journal: 'Evid Based Complement Alternat Med',
      n: '76 men',
      effect: '400 mg/day for 24 weeks: mean hair count up 40% vs 10% on placebo (a net ~30% advantage).',
      caveat: 'Mixed self-assessment/count outcomes, industry-adjacent, no data on the frontal hairline.',
    },
    source: 'playbook',
  },
  {
    id: 'caffeine',
    name: 'Caffeine shampoo',
    grade: 'C',
    verdict: 'OPTIONAL',
    cost: '~$20',
    effort: 'low',
    line: 'Weak-to-moderate evidence, no downside, do not expect much.',
    citation: {
      study: 'Dhurat et al.',
      year: 2017,
      effect: 'Topical 0.2% caffeine non-inferior to 5% minoxidil; a 6-month shampoo trial showed higher satisfaction vs placebo (~85% vs ~36%).',
      caveat: 'Modest effect; treat "non-inferior to minoxidil" claims with care.',
    },
    source: 'playbook',
  },
  {
    id: 'microneedling',
    name: 'Microneedling',
    grade: 'C',
    verdict: 'OPTIONAL',
    cost: '~$25',
    effort: 'weekly',
    line: 'Low-yield without a topical to drive in. Skip unless you enjoy the routine.',
    citation: {
      study: 'Dhurat (2013); Faghihi (2021)',
      year: 2013,
      effect: 'Microneedling plus minoxidil beat minoxidil alone; 0.6 mm depth, roughly weekly, outperformed 1.2 mm.',
      caveat: 'Almost all evidence is as an adjunct to minoxidil. As a standalone the evidence is thin.',
    },
    source: 'playbook',
  },
  {
    id: 'laser',
    name: 'Red light / laser caps',
    grade: 'C',
    verdict: 'OPTIONAL',
    cost: '$300–1,000+',
    effort: '3×/week',
    line: 'Low-risk but poor cost-efficiency. The money is better spent elsewhere if you want a visible change.',
    citation: {
      study: 'Meta-analysis of 8 double-blinded RCTs',
      year: 2019,
      n: '8 RCTs',
      effect: 'Significantly increased hair density vs sham (standardized mean difference ~1.3).',
      caveat: 'Requires thrice-weekly use indefinitely; industry conflict-of-interest is common; will not rebuild a Norwood 3.5.',
    },
    source: 'playbook',
  },
  {
    id: 'biotin',
    name: 'Biotin',
    grade: 'F',
    verdict: 'SKIP',
    cost: '~$15/mo',
    effort: 'low',
    line: 'Essentially useless for hair unless you have a genuine (rare) deficiency.',
    citation: {
      study: 'Multiple reviews (JCAD; systematic reviews)',
      year: 0,
      effect: 'No RCT shows biotin helps hair growth in healthy, non-deficient people. A balanced diet already exceeds requirements.',
      caveat: 'High-dose biotin can skew lab tests, including thyroid and hormone assays.',
    },
    source: 'playbook',
  },
  {
    id: 'fibers',
    name: 'Hair fibers (daily, for an athlete)',
    grade: 'F',
    verdict: 'SKIP',
    cost: '~$25',
    effort: 'daily',
    line: 'For a sweating basketball player, a poor daily solution. Event-tool only.',
    citation: {
      study: 'Independent testing of keratin/plant fibers',
      year: 0,
      effect: 'Cosmetic and not truly waterproof: visible movement and streaking within 15–25 minutes of cardio.',
      caveat: 'Water-soluble dyes can run a greenish tinge under heavy sweat; they also need existing hair to grab.',
    },
    source: 'playbook',
  },
]

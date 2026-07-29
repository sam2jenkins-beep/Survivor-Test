import type { Source } from './types'

// Equipment, from playbook Part 2 (Equipment) and Part 3 (SPF). Prices are the
// playbook's representative figures; ranges are collapsed to a single figure for
// the running total (noted in the UI). Tier totals are COMPUTED from these items,
// not the spec's old ~$100/~$180 headlines. The matte SPF price is Sam-supplied
// (not in the playbook) and tagged source:'sam' to keep the audit trail honest.

export type Tier = 'starter' | 'full'

export interface KitItem {
  id: string
  name: string
  price: number
  tier: Tier // 'starter' items are also part of the full kit
  why: string
  note: string
  source: Source
}

export const KIT: KitItem[] = [
  {
    id: 'magic-clip',
    name: 'Wahl 5-Star Magic Clip (cordless)',
    price: 100,
    tier: 'starter',
    why: 'The one tool that does 90% of this. Best all-around for self-cutting.',
    note: 'Strong motor, guards snap securely, cordless. Playbook range ~$90–110.',
    source: 'playbook',
  },
  {
    id: 'guards',
    name: 'Full guard set (#0.5–#8)',
    price: 15,
    tier: 'starter',
    why: 'The lengths you will actually work between (#0.5 to #2).',
    note: 'Ships separately from some clippers.',
    source: 'playbook',
  },
  {
    id: 'cape',
    name: 'Barber cape',
    price: 12,
    tier: 'starter',
    why: 'Keeps clippings off you; or buzz shirtless over the tub.',
    note: '',
    source: 'playbook',
  },
  {
    id: 'oil',
    name: 'Clipper oil',
    price: 5,
    tier: 'starter',
    why: 'Blades that overheat drag and pull.',
    note: 'Oil every ~30 minutes of use.',
    source: 'playbook',
  },
  {
    id: 't-outliner',
    name: 'T-outliner / T-blade trimmer',
    price: 30,
    tier: 'full',
    why: 'The most control for edges, ears, and the neckline.',
    note: 'Optional; the Magic Clip can do edges more roughly.',
    source: 'playbook',
  },
  {
    id: 'mirror',
    name: 'Handheld mirror',
    price: 15,
    tier: 'full',
    why: 'The two-mirror method for checking the back.',
    note: 'A trifold mirror is better if you buy one.',
    source: 'playbook',
  },
  {
    id: 'ketoconazole',
    name: 'Ketoconazole shampoo (Nizoral)',
    price: 15,
    tier: 'full',
    why: 'The best-supported topical here (see M6). 2–3×/week.',
    note: 'Also controls the dandruff that makes thinning look worse.',
    source: 'playbook',
  },
  {
    id: 'spf',
    name: 'Matte scalp SPF (EltaMD UV Sport)',
    price: 25,
    tier: 'full',
    why: 'Daily, once buzzing short. A burnt, flaky scalp makes thinning look worse.',
    note: 'Matte/sport formula. Price is a real-world figure, not from the playbook.',
    source: 'sam',
  },
  {
    id: 'brush',
    name: 'Boar-bristle brush',
    price: 10,
    tier: 'full',
    why: 'Lifts hair to reveal missed spots.',
    note: '',
    source: 'playbook',
  },
]

export function tierTotal(tier: Tier): number {
  return KIT.filter((i) => tier === 'full' || i.tier === 'starter').reduce((s, i) => s + i.price, 0)
}

export function tierItemIds(tier: Tier): string[] {
  return KIT.filter((i) => tier === 'full' || i.tier === 'starter').map((i) => i.id)
}

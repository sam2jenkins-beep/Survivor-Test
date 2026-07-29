import type { Source } from './types'

// The self-buzz walkthrough, transcribed from playbook Part 2 (Technique, The
// nape, Around the ears). Difficulty is the honest ranking the playbook implies:
// exactly one step is the hard bit (the nape). Knowing there is only one thing to
// be careful about is far less intimidating than nine unranked steps.

export type Difficulty = 'trivial' | 'care' | 'hard'

export interface BuzzStep {
  id: string
  n: number
  title: string
  detail: string
  difficulty: Difficulty
  source: Source
}

export const BUZZ_STEPS: BuzzStep[] = [
  {
    id: 'dry-map',
    n: 1,
    title: 'Dry, clean hair. Map the scalp by hand.',
    detail:
      'Cut on dry, washed hair; wet hair clumps and cuts unevenly. Feel the scalp first for moles and bumps so the clipper never catches them.',
    difficulty: 'trivial',
    source: 'playbook',
  },
  {
    id: 'longer-first',
    n: 2,
    title: 'Start one guard longer than target.',
    detail:
      'First full pass at, say, a #3, then drop to the #2. You cannot add hair back, so the extra pass is your safety margin.',
    difficulty: 'care',
    source: 'playbook',
  },
  {
    id: 'quadrant',
    n: 3,
    title: 'Quadrant the head.',
    detail: 'Divide into top, two sides, and back. Finish one zone fully before moving to the next.',
    difficulty: 'trivial',
    source: 'playbook',
  },
  {
    id: 'against-grain',
    n: 4,
    title: 'Cut against the grain.',
    detail:
      'Move opposite to growth: top usually front to back, sides bottom to up, back upward. Against the grain gives the most even cut.',
    difficulty: 'care',
    source: 'playbook',
  },
  {
    id: 'overlap',
    n: 5,
    title: 'Overlap each pass about 40%.',
    detail: 'Overlapping passes leave no untouched strip between rows.',
    difficulty: 'trivial',
    source: 'playbook',
  },
  {
    id: 'cross-hatch',
    n: 6,
    title: 'Cross-hatch: second pass rotated 90 degrees.',
    detail:
      'Change direction, then diagonal, to catch hairs growing every which way. This is what removes tram lines and the striped look.',
    difficulty: 'care',
    source: 'playbook',
  },
  {
    id: 'nape',
    n: 7,
    title: 'The nape. Taper it, do not block it.',
    detail:
      'Attach a #1, start at the very bottom of the hairline and trim upward about half an inch to an inch, flicking the clipper outward at the end of each stroke so there is no hard line. Work centre outward to each side to stay symmetric. The number one mistake is cutting too high.',
    difficulty: 'hard',
    source: 'playbook',
  },
  {
    id: 'ears',
    n: 8,
    title: 'Ears.',
    detail:
      'Tip the clipper and work carefully around the arc, or use a T-outliner for the most control. The guard-off blade has no skin protection, so go slow.',
    difficulty: 'care',
    source: 'playbook',
  },
  {
    id: 'check-feel',
    n: 9,
    title: 'Check by feel, against the grain.',
    detail:
      'Run fingers against the grain under different light to find longer patches. Trust touch over sight.',
    difficulty: 'trivial',
    source: 'playbook',
  },
]

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  trivial: 'straightforward',
  care: 'take care',
  hard: 'the hard bit',
}

import type { Source } from './types'

// The clipper guard ladder. mm and inches are the playbook guard reference table
// verbatim. `reads` is a one-line verdict traced to playbook Part 1 (haircut
// theory for diffuse thinners). No numbers here are invented.

export interface Guard {
  guard: number
  mm: number
  inches: string
  reads: string
  source: Source
}

export const GUARDS: Guard[] = [
  {
    guard: 0.5,
    mm: 1.5,
    inches: '1/16"',
    reads: 'Near-skin shadow. The lowest-contrast option; drop here over successive weeks.',
    source: 'playbook',
  },
  {
    guard: 1,
    mm: 3,
    inches: '1/8"',
    reads: 'Stubble that nearly erases a receding hairline. Very forgiving on fair skin.',
    source: 'playbook',
  },
  {
    guard: 1.5,
    mm: 4.5,
    inches: '3/16"',
    reads: 'A hair (not skin) length for the sides in a low taper under a #2 top.',
    source: 'playbook',
  },
  {
    guard: 2,
    mm: 6,
    inches: '1/4"',
    reads: 'Uniform #2 all over. Kills the ring of fire; ~84% satisfaction at a #2–3 uniform.',
    source: 'playbook',
  },
  {
    guard: 3,
    mm: 10,
    inches: '3/8"',
    reads: 'Only works if the crown is still fairly dense. Here it is not; contrast starts to return.',
    source: 'playbook',
  },
  {
    guard: 4,
    mm: 13,
    inches: '1/2"',
    reads: 'Length maximizes the see-through effect on a thin crown. Half of the current contrast cut.',
    source: 'playbook',
  },
  {
    guard: 5,
    mm: 16,
    inches: '5/8"',
    reads: 'Too long for a diffuse thinner. Scalp reads through the top under any overhead light.',
    source: 'playbook',
  },
  {
    guard: 6,
    mm: 19,
    inches: '3/4"',
    reads: 'Maximum see-through. Dense sides frame a sparse top: the ring of fire at its worst.',
    source: 'playbook',
  },
]

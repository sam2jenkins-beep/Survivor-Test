import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import type { CutState } from './engine/contrast'

// State shape per HANDOFF §5. Only `progress`, `kit`, and `lastBuzz` persist.
// A first-time visitor (absent state) and a corrupt localStorage key must never
// crash — persist's merge + JSON.parse guarding handle both.

export type KitTier = 'starter' | 'full'

export interface Sim {
  topGuard: number
  sideGuard: number
  lightAngle: number // -1 (below) .. 0 (front) .. 1 (overhead), for M8
  matte: boolean
}

export interface ColorState {
  hair: string // hex; Lab conversion lives in M5
  scalp: string
}

interface State {
  sim: Sim
  color: ColorState
  progress: { completedSteps: string[] }
  kit: { checked: string[]; tier: KitTier }
  lastBuzz: string | null // ISO date

  // sim actions
  setTopGuard: (g: number) => void
  setSideGuard: (g: number) => void
  applyCut: (cut: CutState) => void
  setLightAngle: (a: number) => void
  setMatte: (m: boolean) => void

  // persisted-slice actions
  toggleStep: (id: string) => void
  toggleKitItem: (id: string) => void
  setTier: (tier: KitTier) => void
  setLastBuzz: (iso: string | null) => void
}

// Open on his current cut (tight sides, length on top) so the first thing he
// sees is the high score, then he drags it down himself.
const INITIAL_SIM: Sim = { topGuard: 4, sideGuard: 1, lightAngle: 0, matte: true }

export const useStore = create<State>()(
  persist(
    (set) => ({
      sim: INITIAL_SIM,
      color: { hair: '#a07d4e', scalp: '#e7ccb4' },
      progress: { completedSteps: [] },
      kit: { checked: [], tier: 'starter' },
      lastBuzz: null,

      setTopGuard: (g) => set((s) => ({ sim: { ...s.sim, topGuard: g } })),
      setSideGuard: (g) => set((s) => ({ sim: { ...s.sim, sideGuard: g } })),
      applyCut: (cut) =>
        set((s) => ({ sim: { ...s.sim, topGuard: cut.topGuard, sideGuard: cut.sideGuard } })),
      setLightAngle: (a) => set((s) => ({ sim: { ...s.sim, lightAngle: a } })),
      setMatte: (m) => set((s) => ({ sim: { ...s.sim, matte: m } })),

      toggleStep: (id) =>
        set((s) => {
          const has = s.progress.completedSteps.includes(id)
          return {
            progress: {
              completedSteps: has
                ? s.progress.completedSteps.filter((x) => x !== id)
                : [...s.progress.completedSteps, id],
            },
          }
        }),
      toggleKitItem: (id) =>
        set((s) => {
          const has = s.kit.checked.includes(id)
          return {
            kit: {
              ...s.kit,
              checked: has ? s.kit.checked.filter((x) => x !== id) : [...s.kit.checked, id],
            },
          }
        }),
      setTier: (tier) => set((s) => ({ kit: { ...s.kit, tier } })),
      setLastBuzz: (iso) => set({ lastBuzz: iso }),
    }),
    {
      name: 'lowcontrast.v1',
      storage: createJSONStorage(() => localStorage),
      // Persist only the three durable slices (HANDOFF §5). Sim/color are ephemeral.
      partialize: (s) => ({ progress: s.progress, kit: s.kit, lastBuzz: s.lastBuzz }),
    },
  ),
)

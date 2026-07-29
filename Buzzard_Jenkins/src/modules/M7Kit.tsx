import { KIT, tierTotal, tierItemIds, type Tier } from '../data/kit'
import { useStore } from '../store'
import ModuleFrame from '../components/ModuleFrame'

// Checklist to running total. Two tiers, whose totals are computed from the
// itemized playbook prices. No outbound retailer links; product names only.
// Checkbox state persists to localStorage.

export default function M7Kit() {
  const checked = useStore((s) => s.kit.checked)
  const tier = useStore((s) => s.kit.tier)
  const toggleKitItem = useStore((s) => s.toggleKitItem)
  const setTier = useStore((s) => s.setTier)

  function selectTier(t: Tier) {
    setTier(t)
    // Pre-check the tier's items that are not already checked.
    const want = tierItemIds(t)
    for (const id of want) if (!checked.includes(id)) toggleKitItem(id)
  }

  const total = KIT.filter((i) => checked.includes(i.id)).reduce((s, i) => s + i.price, 0)

  return (
    <ModuleFrame id="m7" module="M7" title="The Kit">
      <p className="mb-5 text-sm leading-relaxed text-muted">
        Everything you need, and nothing you do not. Two tiers: the starter kit does the whole job
        tonight; the full kit adds precision edges and the maintenance pieces. Check items to build a
        running total. It saves to this device.
      </p>

      {/* Tier presets with computed totals */}
      <div className="mb-4 flex gap-2">
        {(['starter', 'full'] as Tier[]).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => selectTier(t)}
            aria-pressed={tier === t}
            className={`flex-1 rounded-lg border px-3 py-2.5 text-left transition-colors ${
              tier === t ? 'border-signal/60 bg-signal/10' : 'border-line bg-panel'
            }`}
          >
            <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-muted capitalize">
              {t}
            </div>
            <div className="tnum font-display text-xl font-semibold text-ink">${tierTotal(t)}</div>
          </button>
        ))}
      </div>

      <ul className="flex flex-col gap-1.5">
        {KIT.map((i) => {
          const on = checked.includes(i.id)
          return (
            <li key={i.id} className="rounded-lg border border-line bg-panel p-3">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={() => toggleKitItem(i.id)}
                  className="mt-0.5 size-4 shrink-0 accent-[var(--color-signal)]"
                />
                <span className="flex-1">
                  <span className="flex items-baseline justify-between gap-2">
                    <span className="text-[13px] text-ink">{i.name}</span>
                    <span className="tnum shrink-0 text-[13px] text-muted">${i.price}</span>
                  </span>
                  <span className="mt-0.5 block text-[12px] leading-snug text-faint">{i.why}</span>
                  {i.note && <span className="mt-0.5 block text-[11px] leading-snug text-faint/80">{i.note}</span>}
                </span>
              </label>
            </li>
          )
        })}
      </ul>

      <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
        <span className="text-[11px] uppercase tracking-[0.24em] text-muted">Your total</span>
        <span className="tnum font-display text-3xl font-bold text-signal">${total}</span>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-faint">
        Prices are the playbook&rsquo;s representative figures; the SPF price is a real-world figure.
        Product names only, no retailer links.
      </p>
    </ModuleFrame>
  )
}

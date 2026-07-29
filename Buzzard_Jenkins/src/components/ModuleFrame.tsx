import type { ReactNode } from 'react'

interface Props {
  id: string
  module: string // e.g. "M2"
  title: string // e.g. "The Ladder"
  children: ReactNode
  className?: string
}

// Shared chrome for modules M2..M9. M1 opens the site with its own bespoke
// full-bleed layout. Module numerals are display-face and desaturated: the amber
// accent is reserved strictly for live interactive values (HANDOFF §6).
export default function ModuleFrame({ id, module, title, children, className }: Props) {
  return (
    <section
      id={id}
      className={`mx-auto w-full max-w-[430px] scroll-mt-4 px-5 py-16 ${className ?? ''}`}
    >
      <header className="mb-6 border-t border-line pt-4">
        <div className="flex items-baseline gap-3">
          <span className="font-display text-lg font-semibold tracking-tight text-faint">
            {module}
          </span>
          <h2 className="font-display text-xl font-semibold tracking-tight text-ink">{title}</h2>
        </div>
      </header>
      {children}
    </section>
  )
}

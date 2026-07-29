import { useState } from 'react'

// A schematic head diagram that annotates the current buzz step. Profile view
// (face left) for grain/quadrant/overlap steps; back view for the nape, with a
// wrong-vs-right toggle. Generative SVG, no photograph.

const LINE = '#313742'
const INK = '#8a9099'
// Instructional highlight ("chalk on slate"), deliberately NOT the amber signal:
// amber is reserved for live interactive values (HANDOFF §6).
const DIAGRAM = '#cbd0d6'

function Arrow({
  x1,
  y1,
  x2,
  y2,
  march = false,
  color = INK,
}: {
  x1: number
  y1: number
  x2: number
  y2: number
  march?: boolean
  color?: string
}) {
  const ang = Math.atan2(y2 - y1, x2 - x1)
  const a = 6
  const hx = x2 - a * Math.cos(ang - 0.5)
  const hy = y2 - a * Math.sin(ang - 0.5)
  const hx2 = x2 - a * Math.cos(ang + 0.5)
  const hy2 = y2 - a * Math.sin(ang + 0.5)
  return (
    <g stroke={color} fill="none" strokeWidth={2} strokeLinecap="round">
      <line x1={x1} y1={y1} x2={x2} y2={y2} className={march ? 'march' : undefined} />
      <polyline points={`${hx},${hy} ${x2},${y2} ${hx2},${hy2}`} strokeLinejoin="round" />
    </g>
  )
}

// Approximate head profile facing left (nose at left).
function HeadProfile({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <path
        d="M78 26 C120 22 168 40 172 96 C174 132 150 150 150 150 L150 168 L120 168 C86 176 40 156 34 112 C30 74 46 40 78 26 Z"
        fill="#17191d"
        stroke={LINE}
        strokeWidth={2}
      />
      {children}
    </>
  )
}

export default function StepDiagram({ stepId }: { stepId: string }) {
  const [showRight, setShowRight] = useState(true)

  if (stepId === 'nape') {
    // Back-of-neck view: wrong = hard blocked line, right = tapered scoop.
    return (
      <div>
        <svg viewBox="0 0 200 200" className="w-full" role="img" aria-label="Nape neckline: a hard blocked line versus a soft tapered scoop">
          {/* back of head */}
          <path d="M50 30 C60 12 140 12 150 30 C160 70 152 120 128 150 L72 150 C48 120 40 70 50 30 Z" fill="#17191d" stroke={LINE} strokeWidth={2} />
          {showRight ? (
            // tapered scoop: curve that flicks outward, no hard stop
            <path d="M62 150 C78 138 122 138 138 150" fill="none" stroke={DIAGRAM} strokeWidth={3} strokeLinecap="round" />
          ) : (
            // hard blocked line
            <line x1="60" y1="150" x2="140" y2="150" stroke="#c0553a" strokeWidth={4} strokeLinecap="butt" />
          )}
          <text x="100" y="182" textAnchor="middle" fontSize="12" fill={showRight ? DIAGRAM : '#c0553a'}>
            {showRight ? 'tapered — grows out clean' : 'blocked — shows every day of regrowth'}
          </text>
        </svg>
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => setShowRight(true)}
            aria-pressed={showRight}
            className={`flex-1 rounded border px-2 py-1.5 text-xs ${showRight ? 'border-signal/60 bg-signal/10 text-ink' : 'border-line text-muted'}`}
          >
            Right: taper
          </button>
          <button
            type="button"
            onClick={() => setShowRight(false)}
            aria-pressed={!showRight}
            className={`flex-1 rounded border px-2 py-1.5 text-xs ${!showRight ? 'border-[#c0553a]/60 bg-[#c0553a]/10 text-ink' : 'border-line text-muted'}`}
          >
            Wrong: block
          </button>
        </div>
      </div>
    )
  }

  return (
    <svg viewBox="0 0 200 200" className="w-full" role="img" aria-label={`Head diagram for step: ${stepId}`}>
      <HeadProfile>
        {stepId === 'quadrant' && (
          <g stroke={DIAGRAM} strokeWidth={1.6} strokeDasharray="4 4" fill="none">
            <line x1="100" y1="24" x2="96" y2="168" />
            <line x1="40" y1="96" x2="168" y2="96" />
          </g>
        )}
        {stepId === 'against-grain' && (
          <>
            <Arrow x1={78} y1={52} x2={150} y2={60} march color={DIAGRAM} />
            <Arrow x1={70} y1={150} x2={64} y2={104} march color={DIAGRAM} />
            <Arrow x1={140} y1={150} x2={150} y2={110} march color={DIAGRAM} />
          </>
        )}
        {stepId === 'overlap' && (
          <g stroke={DIAGRAM} strokeWidth={2} fill="none" opacity={0.9}>
            <line x1="70" y1="60" x2="150" y2="66" />
            <line x1="70" y1="74" x2="150" y2="80" strokeDasharray="3 3" />
            <line x1="70" y1="88" x2="150" y2="94" />
          </g>
        )}
        {stepId === 'cross-hatch' && (
          <>
            <Arrow x1={78} y1={56} x2={150} y2={62} march color={DIAGRAM} />
            <Arrow x1={150} y1={150} x2={90} y2={54} march color={INK} />
          </>
        )}
        {stepId === 'ears' && <circle cx="150" cy="150" r="12" fill="none" stroke={DIAGRAM} strokeWidth={2} />}
        {(stepId === 'dry-map' || stepId === 'longer-first' || stepId === 'check-feel') && (
          <g opacity={0.7}>
            {[...Array(9)].map((_, i) => (
              <circle key={i} cx={70 + (i % 3) * 28} cy={56 + Math.floor(i / 3) * 22} r={1.6} fill={INK} />
            ))}
          </g>
        )}
      </HeadProfile>
    </svg>
  )
}

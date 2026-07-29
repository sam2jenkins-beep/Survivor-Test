// The mirror problem, as a top-down diagram: back to the wall mirror, handheld
// mirror in front, working the back by the reflection of a reflection. Plus the
// honest line from the playbook: the back is done largely by feel, and a uniform
// buzz is forgiving precisely because there is nothing to blend.

const LINE = '#313742'
const INK = '#8a9099'
// Instructional highlight, not the amber signal (reserved for live values).
const DIAGRAM = '#cbd0d6'

export default function MirrorWidget() {
  return (
    <div className="rounded-lg border border-line bg-panel p-4">
      <div className="text-xs font-medium uppercase tracking-[0.2em] text-muted">The mirror problem</div>
      <svg viewBox="0 0 220 140" className="mt-3 w-full" role="img" aria-label="Top-down view: standing with your back to the wall mirror, a handheld mirror in front shows the reflection of the back of your head">
        {/* wall mirror (behind) */}
        <line x1="30" y1="20" x2="190" y2="20" stroke={INK} strokeWidth={3} />
        <text x="110" y="14" textAnchor="middle" fontSize="9" fill={INK}>wall mirror</text>
        {/* head, top-down (back toward wall mirror) */}
        <circle cx="110" cy="70" r="20" fill="#17191d" stroke={LINE} strokeWidth={2} />
        <circle cx="110" cy="58" r="3" fill={INK} />
        {/* handheld mirror (front) */}
        <line x1="80" y1="118" x2="140" y2="118" stroke={DIAGRAM} strokeWidth={3} />
        <text x="110" y="132" textAnchor="middle" fontSize="9" fill={DIAGRAM}>handheld</text>
        {/* sightline: eye -> handheld -> wall -> back of head */}
        <g stroke={DIAGRAM} strokeWidth={1.3} strokeDasharray="3 3" fill="none" opacity={0.85}>
          <line x1="110" y1="58" x2="110" y2="118" />
          <line x1="110" y1="118" x2="110" y2="20" />
        </g>
      </svg>
      <p className="mt-2 text-[13px] leading-relaxed text-muted">
        Realistically, the back is done by feel. A uniform buzz is forgiving for exactly that
        reason: there is no blend to botch. A phone camera of the back before and after catches any
        missed patch.
      </p>
    </div>
  )
}

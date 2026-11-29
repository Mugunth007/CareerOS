import { wordDiff } from './wordDiff'
import './Redline.css'

/**
 * A word diff. Added and removed words carry hidden words for screen readers ("added", "removed"), which ignore
 * <ins> and <del> styling.
 */
export function Redline({
  before,
  after,
  clamp,
  addedLabel = 'added',
  removedLabel = 'removed'
}: {
  before: string
  after: string
  clamp?: boolean
  addedLabel?: string
  removedLabel?: string
}) {
  if (!before && !after)
    return (
      <div className="redline">
        <span className="empty-val">Empty</span>
      </div>
    )
  return (
    <div className={`redline ${clamp ? 'clamp' : ''}`.trim()}>
      {wordDiff(before, after).map((p, i) =>
        p.op === 'ins' ? (
          <ins key={i}>
            <span className="sr-only">{`[${addedLabel}: `}</span>
            {p.text}
            <span className="sr-only">]</span>
          </ins>
        ) : p.op === 'del' ? (
          <del key={i}>
            <span className="sr-only">{`[${removedLabel}: `}</span>
            {p.text}
            <span className="sr-only">]</span>
          </del>
        ) : (
          <span key={i}>{p.text}</span>
        )
      )}
    </div>
  )
}

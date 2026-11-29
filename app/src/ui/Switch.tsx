import './Switch.css'
export function Switch({
  title,
  desc,
  checked,
  onChange,
  onWord = 'On',
  offWord = 'Off'
}: {
  title: string
  desc?: string
  checked: boolean
  onChange: (v: boolean) => void
  /** The state in words beside the switch, so it never rests on the knob's position or colour alone (#219). */
  onWord?: string
  offWord?: string
}) {
  return (
    <label className="switch">
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>
        <span className="t">{title}</span>
        {desc && <span className="d">{desc}</span>}
      </span>
      <span className="switch-word" aria-hidden>
        {checked ? onWord : offWord}
      </span>
    </label>
  )
}

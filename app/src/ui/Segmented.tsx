import './Segmented.css'

/** A small group of pressed buttons for one choice, such as a filter. Exactly one is pressed. */
export function Segmented<T extends string>({
  label,
  options,
  value,
  onChange
}: {
  label: string
  options: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div className="ui-segmented" role="group" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

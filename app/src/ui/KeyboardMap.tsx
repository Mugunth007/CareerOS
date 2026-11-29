import { Drawer } from './Drawer'
import './KeyboardMap.css'

/**
 * The keyboard map (PRD 12.1): every shortcut and what it does, in a modal dialog that Escape closes and that gives
 * focus back to where it was opened from. The caller passes the words; the keys are shown as <kbd>.
 */
export function KeyboardMap({
  title,
  items,
  onClose,
  closeLabel
}: {
  title: string
  items: { keys: string[]; does: string }[]
  onClose: () => void
  closeLabel: string
}) {
  return (
    <Drawer
      title={title}
      onClose={onClose}
      footer={
        <button type="button" className="btn" onClick={onClose}>
          {closeLabel}
        </button>
      }
    >
      <dl className="ui-keymap">
        {items.map((it) => (
          <div key={it.does} className="ui-keymap-row">
            <dt>
              {it.keys.map((k, i) => (
                <span key={k}>
                  {i > 0 && ' + '}
                  <kbd>{k}</kbd>
                </span>
              ))}
            </dt>
            <dd>{it.does}</dd>
          </div>
        ))}
      </dl>
    </Drawer>
  )
}

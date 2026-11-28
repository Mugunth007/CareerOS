import { IF_NO, INTRO, NOTHING_ELSE, PERMISSIONS, SEE_SAMPLE, TITLE, USED_FOR, askedAs } from './copy'
import './permissions.css'

/** Each permission CareerOS asks for, the features that use it, and what happens without it. Reads and writes nothing. */
export function PermissionsScreen() {
  return (
    <main className="page permissions">
      <h1>{TITLE}</h1>
      <p className="lede">{INTRO}</p>
      <ul className="plain-list permission-list">
        {PERMISSIONS.map((p) => (
          <li key={p.key} className="permission stack-tight">
            <h2 id={`perm-${p.key}`}>{p.name}</h2>
            <dl className="permission-facts" aria-labelledby={`perm-${p.key}`}>
              <dt>{USED_FOR}</dt>
              <dd>{p.usedFor}</dd>
              <dt>{IF_NO}</dt>
              <dd>{p.ifNo}</dd>
            </dl>
            <p className="hint">{askedAs(p.key)}</p>
          </li>
        ))}
      </ul>
      <p className="permissions-end">{NOTHING_ELSE}</p>
      <p className="permissions-end">
        <a href="#/sample">{SEE_SAMPLE}</a>
      </p>
    </main>
  )
}

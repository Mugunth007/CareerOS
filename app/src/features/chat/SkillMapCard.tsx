import { Button, Card, Row, Rows } from '../../ui'
import { skillMap, type MappedSkill } from '../../domain/skillMap'
import type { MessageActions } from './actions'
import { Chip } from './Chip'
import { explainOf } from './glossary'
import {
  ASKED_LABEL,
  MAKE_PLAN,
  NONE_ASKED,
  NOT_ASKED_LABEL,
  NO_SKILLS,
  NO_SKILLS_TITLE,
  OPEN,
  OPEN_SKILL_MAP,
  REPLY_WORDS,
  SKILL_MAP_KIND,
  SKILL_MAP_NOTE,
  askedBy,
  forGap,
  moreSkills,
  skillMapTitle,
  topLearnable
} from './copy'
import { gapsAcross, listOf } from './skill'

/** The most skills each group lists on the card; Open shows them all. */
const SHOWN = 5

/** One group of skills: each with the facts behind it and, when asked for, the companies that ask. */
function SkillRows({ label, skills, a }: { label: string; skills: MappedSkill[]; a: MessageActions }) {
  return (
    <Rows label={label}>
      {skills.map((s) => {
        const companies = s.targetIds.flatMap((id) => a.targets.get(id)?.company ?? [])
        return (
          <Row key={s.id} label={s.name}>
            {s.factIds.map((id) => (
              <Chip key={id} id={id} a={a} />
            ))}
            {companies.length > 0 && <span>{askedBy(listOf(companies))}</span>}
          </Row>
        )
      })}
    </Rows>
  )
}

/** Both groups, each under its heading: the card shows the first few of each, the side panel all of them. */
function Groups({
  asked,
  notAsked,
  a,
  max
}: {
  asked: MappedSkill[]
  notAsked: MappedSkill[]
  a: MessageActions
  max?: number
}) {
  const cut = (xs: MappedSkill[]) => (max === undefined ? xs : xs.slice(0, max))
  return (
    <>
      <h3 className="chat-map-group">{ASKED_LABEL}</h3>
      {asked.length ? (
        <SkillRows label={ASKED_LABEL} skills={cut(asked)} a={a} />
      ) : (
        <p className="chat-meta">{NONE_ASKED}</p>
      )}
      {notAsked.length > 0 && (
        <>
          <h3 className="chat-map-group">{NOT_ASKED_LABEL}</h3>
          <SkillRows label={NOT_ASKED_LABEL} skills={cut(notAsked)} a={a} />
        </>
      )}
    </>
  )
}

/**
 * The Skill map (PRD 6.5): the person's skills from their facts, in two groups (the ones their jobs ask for, most jobs
 * first, and the rest), each with the facts behind it. Drawn live. Open shows it all in the side panel; Make a learning
 * plan starts one for the most-asked gap that is learnable in weeks, when there is one.
 */
export function SkillMapCard({ a }: { a: MessageActions }) {
  const targets = [...a.targets.values()]
  const { asked, notAsked } = skillMap({ records: a.records, targets, fits: a.fits })
  const total = asked.length + notAsked.length
  if (!total)
    return (
      <Card
        kind={SKILL_MAP_KIND}
        title={NO_SKILLS_TITLE}
        actions={<Button onClick={() => a.onGo('#/profile')}>{REPLY_WORDS['open-profile']}</Button>}
      >
        <p>{NO_SKILLS}</p>
      </Card>
    )
  const learn = gapsAcross(targets, a.fits, a.records, a.answers, a.direction).gaps.find((g) => g.kind === 'learnable')
  const title = skillMapTitle(total)
  const hidden = Math.max(0, asked.length - SHOWN) + Math.max(0, notAsked.length - SHOWN)
  return (
    <Card
      kind={SKILL_MAP_KIND}
      title={title}
      className="chat-gaps chat-map"
      {...explainOf('skill-map')}
      actions={
        <>
          <Button
            aria-label={OPEN_SKILL_MAP}
            onClick={() => a.onPanel(title, <Groups asked={asked} notAsked={notAsked} a={a} />)}
          >
            {OPEN}
          </Button>
          {learn && (
            <Button
              variant="primary"
              disabled={a.busy}
              aria-label={forGap(MAKE_PLAN, learn.text)}
              onClick={() => a.onGap('plan', learn.key)}
            >
              {MAKE_PLAN}
            </Button>
          )}
        </>
      }
    >
      <Groups asked={asked} notAsked={notAsked} a={a} max={SHOWN} />
      {hidden > 0 && <p className="chat-meta">{moreSkills(hidden)}</p>}
      {learn && <p className="chat-meta">{topLearnable(learn.text)}</p>}
      <p className="chat-meta">{SKILL_MAP_NOTE}</p>
    </Card>
  )
}

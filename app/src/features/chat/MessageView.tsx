import { Fragment, type ReactNode } from 'react'
import {
  Bubble,
  Button,
  Card,
  CheckedLine,
  CoachMessage,
  Divider,
  FactChip,
  FileMessage,
  LeftOutLine,
  Note,
  PastedBlock,
  QuickReplies,
  Sentence,
  UserMessage
} from '../../ui'
import { labelOf } from '../../domain/labels'
import type { Block, Id, Message, Rec, ReplyId } from '../../model/types'
import type { MessageActions } from './actions'
import { coachOf } from './coaches'
import {
  ADDED_KIND,
  GENERAL,
  PASTED_LINK,
  PASTED_TEXT,
  REJECTED,
  REMOVED,
  REPLIES,
  REPLY_WORDS,
  REVIEW_IN_PROFILE,
  RULE_UNKNOWN,
  RULE_WORDS,
  SOURCE_GONE,
  STATE_WORDS,
  UNCONFIRMED,
  aboutCoach,
  checkedAgainst,
  factName,
  factsRead,
  joined,
  leftOut
} from './copy'

const short = (s: string, n = 40) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)
/** A fact chip's short label. */
function chipLabel(r: Rec): string {
  if (r.kind === 'position') return short(`${r.organization} · ${r.title}`)
  return short(labelOf(r))
}
/** The short id shown in the check gutter. */
const gutterId = (id: Id) => id.slice(-4).toUpperCase()

/** A chip for a fact, drawn from the record as it is now, so confirming it changes every chip that cites it. */
export function Chip({ id, a }: { id: Id; a: Pick<MessageActions, 'byId' | 'onFact'> }) {
  const r = a.byId.get(id)
  if (!r)
    return (
      <FactChip
        state="rejected"
        label={gutterId(id)}
        word={REMOVED}
        name={factName(gutterId(id), STATE_WORDS.removed)}
        onOpen={() => a.onFact(id)}
      />
    )
  const state = r.prov.review === 'confirmed' ? 'confirmed' : r.prov.review === 'rejected' ? 'rejected' : 'unconfirmed'
  return (
    <FactChip
      state={state}
      label={chipLabel(r)}
      word={state === 'rejected' ? REJECTED : UNCONFIRMED}
      name={factName(labelOf(r), STATE_WORDS[state])}
      onOpen={() => a.onFact(id)}
    />
  )
}

function SourceCard({ sourceId, a }: { sourceId: Id; a: MessageActions }) {
  const name = a.sources.get(sourceId)
  const n = a.records.filter((r) => r.prov.sourceId === sourceId).length
  return (
    <Card
      kind={ADDED_KIND}
      title={name ?? SOURCE_GONE}
      actions={name ? <Button onClick={() => a.onGo('#/profile')}>{REVIEW_IN_PROFILE}</Button> : undefined}
    >
      {name && <p>{factsRead(n)}</p>}
    </Card>
  )
}

function CoachBlock({ block, msg, a }: { block: Block; msg: Message & { from: 'coach' }; a: MessageActions }) {
  switch (block.kind) {
    case 'sentences':
      return (
        <>
          {block.items.length > 0 && (
            <Bubble>
              <p>
                {block.items.map((s, i) => (
                  <Sentence
                    key={i}
                    gutter={s.facts.length ? s.facts.map(gutterId).join(' ') : GENERAL}
                    checked={s.facts.length > 0}
                    facts={
                      s.facts.length ? (
                        <>
                          {s.facts.map((id) => (
                            <Chip key={id} id={id} a={a} />
                          ))}
                        </>
                      ) : undefined
                    }
                  >
                    {s.text}
                  </Sentence>
                ))}
              </p>
            </Bubble>
          )}
          {block.leftOut.length > 0 && (
            <LeftOutLine summary={leftOut(block.leftOut.length)}>
              <ul>
                {block.leftOut.map((l, i) => (
                  <li key={i}>{RULE_WORDS[l.rule as keyof typeof RULE_WORDS] ?? RULE_UNKNOWN}</li>
                ))}
              </ul>
            </LeftOutLine>
          )}
          {block.checkedAgainst.length > 0 && (
            <CheckedLine onOpen={() => a.onChecks(block.checkedAgainst)}>
              {checkedAgainst(block.checkedAgainst.length)}
            </CheckedLine>
          )}
        </>
      )
    case 'card':
      return <SourceCard sourceId={block.card.sourceId} a={a} />
    case 'replies':
      return (
        <QuickReplies
          label={REPLIES}
          options={block.options.map((id, i) => ({ id, label: REPLY_WORDS[id], primary: i === 0 && !block.picked }))}
          picked={block.picked}
          onPick={(id) => {
            if (!a.busy) a.onPick(msg.id, id as ReplyId)
          }}
        />
      )
    case 'note':
      return <Note>{block.text}</Note>
    default:
      return null
  }
}

/** One message. Dividers and notes stand on their own line; the rest of a coach's blocks sit under its name. */
export function MessageView({ msg, a }: { msg: Message; a: MessageActions }) {
  if (msg.from === 'person') {
    return (
      <>
        {msg.blocks.map((b, i) => {
          if (b.kind === 'words') return <UserMessage key={i}>{b.text}</UserMessage>
          if (b.kind === 'pasted')
            return (
              <PastedBlock key={i} label={b.as === 'link' ? PASTED_LINK : PASTED_TEXT} mono={b.as === 'link'}>
                {b.as === 'link' ? b.text : short(b.text, 600)}
              </PastedBlock>
            )
          if (b.kind === 'file') return <FileMessage key={i} name={b.name} size={sizeOf(b.size)} />
          return null
        })}
      </>
    )
  }
  const coach = coachOf(msg.coach)
  const standalone = (b: Block) => b.kind === 'divider'
  const inner = msg.blocks.filter((b) => !standalone(b))
  const out: ReactNode[] = msg.blocks.filter(standalone).map((b, i) =>
    b.kind === 'divider' ? (
      <Divider key={`d${i}`} coach={b.coach}>
        {joinedLine(b.coach)}
      </Divider>
    ) : null
  )
  if (inner.length)
    out.push(
      <CoachMessage
        key="m"
        coach={msg.coach}
        name={coach.name}
        initial={coach.initial}
        onInfo={() => a.onCoach(msg)}
        infoLabel={aboutCoach(coach.name)}
      >
        {inner.map((b, i) => (
          <Fragment key={i}>
            <CoachBlock block={b} msg={msg} a={a} />
          </Fragment>
        ))}
      </CoachMessage>
    )
  return <>{out}</>
}

const joinedLine = (id: 'career' | 'skill') => joined(coachOf(id).name)

/** A file's size in plain units. */
function sizeOf(n: number): string {
  if (n < 1024) return `${n} B`
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`
  return `${(n / (1024 * 1024)).toFixed(1)} MB`
}

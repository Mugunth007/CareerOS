// The Interview coach's cards (#354, #355, #356; docs/specs/interviews.md), drawn by code from the person's data.
import { useRef, useState } from 'react'
import { Aside, Button, Card, Row, Rows, TextArea, focusSoon } from '../../ui'
import type { Id, Message, Story, StoryPart } from '../../model/types'
import type { MessageActions } from './actions'
import { Chip } from './Chip'
import {
  CANCEL,
  EDIT,
  INTERVIEWER_ROLES,
  MOCK_DONE,
  MOCK_FEEDBACK,
  MOCK_FIXED_NOTE,
  MOCK_INTRO,
  MOCK_KIND,
  MOCK_STOPPED,
  SEND_ANSWER,
  STOP,
  STOP_MOCK,
  YOUR_ANSWER,
  mockTitle,
  questionOf,
  OPEN,
  REMOVE,
  SAVE,
  SAVE_STORY,
  STORY_BLANK_RESULT,
  STORY_BLANK_TASK,
  STORY_KIND,
  STORY_NOTE,
  STORY_PARTS,
  STORY_REMOVED,
  UNDO,
  editStory,
  removeStory
} from './copy'

type PartKey = keyof Story['parts']
const KEYS: PartKey[] = ['situation', 'task', 'action', 'result']
const blankWords = (k: PartKey) => (k === 'result' ? STORY_BLANK_RESULT : STORY_BLANK_TASK)

/** A story as text, for Open and Copy: each part on its own line, a blank as its prompt in brackets. */
export function storyText(title: string, parts: Story['parts']): string {
  return [title, '', ...KEYS.map((k) => `${STORY_PARTS[k]}: ${parts[k].text.trim() || `[${blankWords(k)}]`}`)].join(
    '\n'
  )
}

/** One part: its sentence with fact tags, or the blank's prompt, or the person's own words. */
function PartRow({ k, part, a }: { k: PartKey; part: StoryPart; a: MessageActions }) {
  return (
    <Row label={STORY_PARTS[k]}>
      {part.text.trim() ? (
        <span>
          {part.text}{' '}
          {part.facts.map((id) => (
            <Chip key={id} id={id} a={a} />
          ))}
        </span>
      ) : (
        <em className="chat-meta">[{blankWords(k)}]</em>
      )}
    </Row>
  )
}

/**
 * The Story card (#354): the draft with Save, or the saved story drawn live with Open, Edit and Remove. Edit changes
 * a part in place; a part on facts is checked again, and a blank the person fills is their own words.
 */
export function StoryCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: { storyId?: Id; draft?: Omit<Story, 'id' | 'createdAt' | 'updatedAt' | 'rev'>; removed?: true }
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [editing, setEditing] = useState<Story['parts'] | null>(null)
  const [problem, setProblem] = useState<string | null>(null)
  if (card.removed)
    return (
      <div ref={ref}>
        <Card
          kind={STORY_KIND}
          actions={
            <Button
              onClick={() => {
                a.onUndoRemoveStory(msg.id)
                focusSoon(() => ref.current?.querySelector('button'))
              }}
            >
              {UNDO}
            </Button>
          }
        >
          <p>{STORY_REMOVED}</p>
        </Card>
      </div>
    )
  const saved = card.storyId ? a.stories.get(card.storyId) : undefined
  const story = saved ?? card.draft
  if (!story) return null
  const text = storyText(story.title, story.parts)
  if (editing && saved)
    return (
      <div ref={ref}>
        <Card
          kind={STORY_KIND}
          title={story.title}
          actions={
            <>
              <Button
                variant="primary"
                disabled={a.busy}
                onClick={async () => {
                  const why = await a.onEditStory(saved.id, editing)
                  setProblem(why)
                  if (!why) {
                    setEditing(null)
                    focusSoon(() => ref.current?.querySelector('[data-focus="edit"]'))
                  }
                }}
              >
                {SAVE}
              </Button>
              <Button variant="ghost" onClick={() => (setEditing(null), setProblem(null))}>
                {CANCEL}
              </Button>
            </>
          }
        >
          {KEYS.map((k) => (
            <TextArea
              key={k}
              label={STORY_PARTS[k]}
              value={editing[k].text}
              placeholder={editing[k].blank ? blankWords(k) : undefined}
              onChange={(v) =>
                setEditing({
                  ...editing,
                  // A blank stays the person's own words; a part on facts keeps its facts, and is checked on Save.
                  [k]: { ...editing[k], text: v }
                })
              }
            />
          ))}
          {problem && (
            <p role="alert" className="chat-meta">
              {problem}
            </p>
          )}
        </Card>
      </div>
    )
  return (
    <div ref={ref}>
      <Card
        kind={STORY_KIND}
        title={story.title}
        actions={
          saved ? (
            <>
              <Button onClick={() => a.onOpenText(story.title, text)}>{OPEN}</Button>
              <Button data-focus="edit" aria-label={editStory(story.title)} onClick={() => setEditing(saved.parts)}>
                {EDIT}
              </Button>
              <Button
                variant="ghost"
                aria-label={removeStory(story.title)}
                onClick={() => {
                  a.onRemoveStory(msg.id)
                  focusSoon(() => ref.current?.querySelector('button'))
                }}
              >
                {REMOVE}
              </Button>
            </>
          ) : (
            <Button
              variant="primary"
              disabled={a.busy}
              onClick={async () => {
                const why = await a.onSaveStory(msg.id)
                setProblem(why)
                if (!why) focusSoon(() => ref.current?.querySelector('[data-focus="edit"]'))
              }}
            >
              {SAVE_STORY}
            </Button>
          )
        }
      >
        <Rows label={story.title}>
          {KEYS.map((k) => (
            <PartRow key={k} k={k} part={story.parts[k]} a={a} />
          ))}
        </Rows>
        <Aside>{STORY_NOTE}</Aside>
        {problem && (
          <p role="alert" className="chat-meta">
            {problem}
          </p>
        )}
      </Card>
    </div>
  )
}

/**
 * The Mock interview card (#355): the interviewer by role, then each question in turn. An answered question shows the
 * person's own words and the points on them; the next one has the answer box. Stop ends it, keeping what was said.
 */
export function MockCard({
  msg,
  card,
  a
}: {
  msg: Message
  card: Extract<Extract<Message['blocks'][number], { kind: 'card' }>['card'], { type: 'mock' }>
  a: MessageActions
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [draft, setDraft] = useState('')
  const job = card.targetId ? a.targets.get(card.targetId) : undefined
  const role = INTERVIEWER_ROLES[card.interviewer]
  const next = card.turns.findIndex((t) => !t.answer)
  const shown = card.ended || next < 0 ? card.turns : card.turns.slice(0, next + 1)
  const open = !card.ended && next >= 0
  return (
    <div ref={ref}>
      <Card
        kind={MOCK_KIND}
        title={mockTitle(role, job ? `${job.role} at ${job.company}` : undefined)}
        actions={
          open ? (
            <Button variant="ghost" aria-label={STOP_MOCK} disabled={a.busy} onClick={() => a.onMockStop(msg.id)}>
              {STOP}
            </Button>
          ) : undefined
        }
      >
        <p className="chat-meta">{MOCK_INTRO}</p>
        <ol className="chat-mock">
          {shown.map((t, i) => (
            <li key={i}>
              <p>
                <span className="chat-meta">{questionOf(i + 1, card.turns.length)}</span>
                <br />
                <strong>{t.question}</strong>
              </p>
              {t.answer ? (
                <>
                  <blockquote className="chat-mock-answer">{t.answer}</blockquote>
                  {t.feedback && (
                    <div>
                      <p className="chat-meta">{MOCK_FEEDBACK}</p>
                      <ul>
                        {t.feedback.map((p, j) => (
                          <li key={j}>
                            {p.text}{' '}
                            {p.facts.map((id) => (
                              <Chip key={id} id={id} a={a} />
                            ))}
                          </li>
                        ))}
                      </ul>
                      {t.fixed && <p className="chat-meta">{MOCK_FIXED_NOTE}</p>}
                    </div>
                  )}
                </>
              ) : open && i === next ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    if (!draft.trim() || a.busy) return
                    await a.onMockAnswer(msg.id, i, draft)
                    setDraft('')
                    focusSoon(() => ref.current?.querySelector('textarea') ?? ref.current?.querySelector('h3'))
                  }}
                >
                  <TextArea label={YOUR_ANSWER} value={draft} onChange={setDraft} />
                  <div className="ui-actions">
                    <Button type="submit" variant="primary" disabled={a.busy || !draft.trim()}>
                      {SEND_ANSWER}
                    </Button>
                  </div>
                </form>
              ) : null}
            </li>
          ))}
        </ol>
        {card.ended && <p>{card.ended === 'done' ? MOCK_DONE : MOCK_STOPPED}</p>}
      </Card>
    </div>
  )
}

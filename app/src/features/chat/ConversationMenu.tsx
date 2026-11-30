import type { ReactNode } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { deleteConversation, restoreConversation, type Deleted } from '../../domain/conversations'
import type { Repo } from '../../model/repo'
import { chatHash, navigate, parseRoute } from '../../router'
import { Menu, MenuItem, useRailPick, useToast, type FocusTarget } from '../../ui'
import {
  CONVERSATION_OPTIONS,
  DELETE_CONVERSATION,
  DELETE_CONVERSATION_FAILED,
  RENAME,
  UNDO,
  UNDO_DELETE_FAILED,
  conversationDeleted,
  optionsFor
} from './copy'

const isOpen = (id: string) => {
  const r = parseRoute(location.hash)
  return r.name === 'chat' && r.id === id
}
/** The rail's link to a conversation, once the rail lists it again. */
const railLink = (id: string) => () =>
  Array.from(document.querySelectorAll<HTMLAnchorElement>('a.ui-rail-item')).find(
    (a) => a.getAttribute('href') === chatHash(id)
  )
const heading = () => document.querySelector<HTMLElement>('#content h1')

/**
 * What can be done to one conversation (PRD 6.7): Rename, when `onRename` is given, and Delete conversation, with Undo
 * on a toast. Deleting keeps everything made in it (features/messages.ts, DELETE_KEEPS). Deleting the one that is open goes to the
 * home address; otherwise focus goes to `after`. Undo puts it back, opens it again if it was open, and focuses it.
 */
export function ConversationMenu({
  repo,
  conv,
  inRail = false,
  disabled,
  onRename,
  extra,
  after
}: {
  repo: Repo
  conv: { id: string; title: string }
  /** In the rail the button is named for the conversation; in its own header it is "Conversation options". */
  inRail?: boolean
  disabled?: boolean
  onRename?: () => void
  /** More items before Delete, such as Show checks on a phone. */
  extra?: ReactNode
  /** Where focus goes after deleting a conversation that is not open. */
  after?: FocusTarget
}) {
  const toast = useToast()
  // In the drawer rail, going home closes the drawer, as picking a page does.
  const picked = useRailPick()
  const undo = async (d: Deleted, wasOpen: boolean) => {
    try {
      await restoreConversation(repo, d)
      if (wasOpen) navigate(chatHash(d.conv.id))
    } catch {
      toast.show(UNDO_DELETE_FAILED)
    }
  }
  const remove = async () => {
    const wasOpen = isOpen(conv.id)
    let d: Deleted | null
    try {
      d = await deleteConversation(repo, conv.id)
    } catch {
      toast.show(DELETE_CONVERSATION_FAILED)
      return
    }
    if (!d) return
    const done = d
    if (wasOpen) {
      picked?.()
      navigate('#/')
    }
    toast.show(conversationDeleted(done.conv.title), {
      label: UNDO,
      run: () => void undo(done, wasOpen),
      focus: wasOpen ? heading : railLink(done.conv.id)
    })
    // Its row leaves the rail, so focus moves off its menu button.
    if (!wasOpen && after) after()?.focus()
  }
  return (
    <Menu
      label={<MoreHorizontal size={18} aria-hidden />}
      name={inRail ? optionsFor(conv.title) : CONVERSATION_OPTIONS}
      place="down right"
      disabled={disabled}
    >
      {onRename && <MenuItem onSelect={onRename}>{RENAME}</MenuItem>}
      {extra}
      <MenuItem danger onSelect={() => void remove()}>
        {DELETE_CONVERSATION}
      </MenuItem>
    </Menu>
  )
}

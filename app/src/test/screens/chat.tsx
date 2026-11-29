// Shared setup for the conversation screen tests: a stand-in canvas and an open ChatScreen. Only tests import this file.
import { screen } from '@testing-library/react'
import { useState, type ReactNode } from 'react'
import { Canvas } from '../../ui'
import { CanvasContext, type CanvasPanel } from '../../features/canvas'
import { ChatScreen } from '../../features/chat'
import { fakeRuntime, seededRepo, type StoreData } from '../builders'
import { renderWithStore } from '../render'

/** A stand-in for the shell's canvas: it shows panels and remembers which were opened. */
function TestCanvas({ children, opened }: { children: ReactNode; opened: CanvasPanel[] }) {
  const [panel, setPanel] = useState<CanvasPanel | null>(null)
  return (
    <CanvasContext.Provider
      value={{
        open: (p) => {
          opened.push(p)
          setPanel(p)
        },
        close: () => setPanel(null)
      }}
    >
      {children}
      {panel && (
        <Canvas
          title={panel.kind === 'fact' ? 'Fact' : panel.title}
          closeLabel="Close the side panel"
          onClose={() => setPanel(null)}
        >
          {panel.kind === 'fact' ? <p>Fact {panel.id}</p> : panel.body}
        </Canvas>
      )}
    </CanvasContext.Provider>
  )
}

/** A conversation screen, open: a stored one (`id`), a new one, or Getting started (`start`). */
export async function openChat(
  o: { id?: string | null; start?: boolean; data?: StoreData; ai?: Record<string, unknown> } = {}
) {
  const rt = fakeRuntime({ ai: o.ai })
  const repo = await seededRepo(rt, o.data)
  const opened: CanvasPanel[] = []
  const view = renderWithStore({ rt, repo }, (s) => (
    <TestCanvas opened={opened}>
      <ChatScreen repo={s.repo} rt={s.rt} id={o.id ?? null} start={o.start} />
    </TestCanvas>
  ))
  await screen.findByRole('log', { name: 'Conversation' })
  return { ...view, opened, box: () => screen.getByRole('textbox', { name: 'Message' }) }
}

export const chatLog = () => screen.getByRole('log', { name: 'Conversation' })

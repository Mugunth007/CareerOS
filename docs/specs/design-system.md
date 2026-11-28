# Design system

CareerOS shares its visual language with Folio: warm grey paper, a single pine green, a yellow marker for "changed", a red pen for "removed". Serif for words people read and write, grotesk for the interface. Quiet, dense, ruled lines instead of boxes. Everything lives in `src/ui/`; feature screens use these components and nothing else.

## Tokens (`src/ui/tokens.css`)
Names and values start from Folio's; `--faint` and `--control` are adjusted for contrast (#66). Light values on `:root`; dark under `@media (prefers-color-scheme: dark)` guarded by `:root:not([data-theme="light"])`, and again under `:root[data-theme="dark"]`. `body` has an explicit background.

| Token | Light | Use |
|---|---|---|
| `--paper` | #f2f3f1 | page background |
| `--sheet` | #ffffff | surfaces, inputs, drawer |
| `--sunk` | #ebedea | hover, banner, recessed |
| `--ink` | #1b2421 | text |
| `--graphite` | #5d6763 | secondary text |
| `--faint` | #636d69 (dark #87918c) | tertiary text: placeholders, counts, meta. At least 4.5:1 on `--paper`, `--sheet` and `--sunk`; hints and quiet links still use `--graphite` |
| `--rule` / `--rule-strong` | #e1e4e1 / #cfd4d0 | decorative lines only: hairlines / button, stepper and empty-state borders, where the text identifies the thing |
| `--control` | #808985 (dark #6b7571) | the boundary that identifies a control: input, textarea and select borders, the switch track, the select chevron. At least 3:1 on every surface |
| `--pine`, `--pine-hover`, `--pine-wash`, `--on-pine` | #1f6f5c, #185b4b, #e3f0eb, #fff | the one accent: actions, focus, "new" |
| `--marker`, `--marker-ink`, `--marker-bar` | #f6e7a8, #7a5d0c, #e0bf3e | "changed or worth a look": margin mark, inserted words |
| `--redline`, `--redline-wash` | #b5432f, #f8e4df | removed, errors |
| `--shadow`, `--shadow-lg` | neutral black alpha | menus, drawer only |
| `--ui` | Schibsted Grotesk | interface |
| `--serif` | Newsreader | titles, prose, entries |
| `--r-sm` / `--r-md` / `--r-lg` | 6 / 10 / 14 px | radii |

Contrast (WCAG 2.2 AA) is enforced by `ui/tokens.test.ts`, which reads `tokens.css` and checks, in light and both dark blocks: the text tokens (`--ink`, `--graphite`, `--faint`, `--pine`, `--marker-ink`, `--redline`) at 4.5:1 on `--paper`, `--sheet` and `--sunk`; each tag's text on its fill and `--on-pine` on `--pine` and `--pine-hover` at 4.5:1; and `--control` and `--pine` (focus ring, checked switch) at 3:1 on every surface. A new token pair a person must read goes in that test.

Fonts are bundled: `ui/fonts.css` declares the Latin, variable-weight files of Schibsted Grotesk and Newsreader (normal and italic) from `@fontsource-variable`, and the artifact build inlines them into `app.css` as data URIs. No font host is asked for anything (#61).

## Type scale
- Interface: 14px / 1.5 `--ui`. Labels 12.5px, hints and meta 12px, tags 11.5px.
- Page title (topbar) 15px, weight 600.
- Entry title 18px serif, weight 500. Change title 16px serif.
- Prose and redlines: serif 15 to 16.5px, line height 1.55.
- Display name 34px serif, weight 450.

## Spacing
4px base. Field gap 5px; stack gap 20px; grid gap 18 by 20px; entry row padding 16px; drawer padding 24px. Page gutter 40px on desktop, 16px at 375px wide. No horizontal page scroll at 375px.

## Components
`Button` (primary, ghost, danger, size lg), `Field`, `TextArea`, `Select`, `Check`, `Switch`, `EntryList` and `Entry`, `Tag` (default neutral, marker, new, del), `Redline`, `Drawer`, `Menu`, `Toast` and `useToast`, `Announcer` with `announce` and `announceStep`, `focusSoon`, `Empty`, `Banner`, `Stepper`, `wordDiff`.

- `Tag` tones each mean one thing. The default is neutral (`--graphite` on `--sunk`) for plain facts such as a status or a tier. `marker` is only for "not confirmed" or "changed" (Not confirmed yet, To confirm, Reworded, Confirm before sending). `new` (pine) is good news (Confirmed, You have this). `del` (red) is removed or a problem (Rejected, Not in the download). The words always say the state too; colour is never the only cue.
- The page title receives focus after navigation. A keyboard user sees the pine focus ring; a pointer user sees a pine underline. Its outline is never removed with nothing in its place.
- The margin mark (`.marked`) is a 3px marker-coloured bar in the left margin. It flags anything changed and not yet confirmed. It is the only decoration used for state.
- `Redline` renders `<del>` (red, struck) and `<ins>` (marker highlight) as React elements.
- `Drawer`: Escape closes, focus is trapped inside, focus returns to the opener on close.
- `Menu`: Escape closes and returns focus to the trigger; arrow keys move between items.
- `Stepper`: a quiet numbered row. Current step in `--ink`, done steps with a small check, upcoming in `--faint`. No progress bar, no fills.
- `Toast`: `useToast().show(message)`; one `<ToastHost />` rendered once in `App`.
- `Announcer`: one visually hidden polite live region (`role="status"`), rendered once in `App` beside the toast host and always on the page. `announce(message)` says a message; each message is a new node, so the same words said twice are read twice. `announceStep({ start, done, failed }, run)` says `start`, runs the step and says `done` when it returns true, `failed` when it returns false or throws. Every step with Claude says it starts and how it ended through it; a "Claude is reading…" line beside the button is only shown, never a live region of its own. Progress that counts (a restore, a LinkedIn read section by section) is only shown: a screen reader hears the start and the end once each.
- `focusSoon(...targets)`: after an action that disables, moves or removes the focused control, moves focus to the first target that is on the page and enabled, once the screen is drawn again. It gives up when the person has moved focus meanwhile. A heading target gets `tabindex="-1"`.

## Gallery
`#/gallery` renders every component in every state, with a light/dark toggle that sets `data-theme` on `<html>`.

## Anti-patterns (banned)
- Gradients, anywhere.
- Emoji, anywhere. Icons come from `lucide-react`, thin stroke.
- Sparkle, wand or "magic" icons for AI.
- Score rings, gauges or dials.
- Percentages as a fit score. Fit is said in words.
- Chat bubbles as a main surface.
- Glassmorphism: blur, frosted panels, translucent cards.
- Coloured drop shadows. Shadows are neutral and used only on floating things.
- Centered hero layouts with pill badges.
- Copy that sells. Copy is plain words, written the way a careful colleague would say it.
- Setting markup from strings (`dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `insertAdjacentHTML`).
- Layout helpers `.row-start`, `.row-end`, `.stack-tight` and `.head-block` are defined once in `base.css` for every screen. Borders use `--rule`. `.btn` is never underlined, also on a link. A field's hint is tied to its input with `aria-describedby`.

- Toast: a message for four seconds, or ten with an action button such as Undo; it waits while hovered or while focus is inside it, the pointer and focus each holding it, and then counts down only the time it had left. An action button goes when it is used, so focus moves to the target the action names (the item put back), else to what had focus when the toast was shown. Messages go when their host unmounts. Entry: an optional `aside` shows under the row whether or not the body is open.

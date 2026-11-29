# Components

The reusable components in [`app/src/ui/`](../../app/src/ui/), built on the [design system](SYSTEM.md). Each one has its own CSS file, uses tokens only and is shown with every state in the gallery (`#/gallery` in `npm run dev`).

The 2.0 conversation components are tracked in #158 and listed here when they land.

## From 1.x, on the new tokens

| Component | Use |
|---|---|
| `Button`, `IconButton` | Actions. Variants: default, `primary`, `ghost`, `danger`; size `lg`. An icon-only button needs `aria-label`. |
| `Field`, `TextArea`, `Select`, `Check`, `Switch` | Form controls with visible labels and helper text. |
| `Entry`, `EntryList` | A list of records with actions. |
| `Tag` | A short label. Tones: neutral, `marker` (needs you), `new` (good news), `del` (removed or a problem). |
| `Empty` | An empty state with a title and one next step. |
| `Drawer` | A panel that slides over the page. |
| `Redline` | A changed line, with insertions and deletions. |
| `Banner` | An in-page notice. |
| `Menu`, `MenuItem`, `MenuLabel`, `MenuRule` | A popup menu. |
| `Stepper` | Progress through numbered steps. |
| `ToastHost`, `useToast` | A short message that goes away. |
| `Announcer`, `announce` | Polite screen reader announcements. |

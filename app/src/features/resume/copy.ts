// Every user-facing string the tailored resume and its download show.

export const NEED_FIT = 'Read the fit first.'
export const NEED_FIT_FIRST = 'Read the fit first.'

// ResumePanel
/** One count at the top of the resume, in place of a tag on every line. */
export const yourWordsCount = (n: number) =>
  `${n} ${n === 1 ? 'line rests' : 'lines rest'} on facts in your own words. Read ${n === 1 ? 'it' : 'them'} once more before you send.`
export const unconfirmedCount = (n: number) =>
  `${n} ${n === 1 ? "line rests on a fact you haven't" : "lines rest on facts you haven't"} confirmed`
export const TAILORED_RESUME = 'Tailored resume'
export const INTRO =
  'Claude writes lines for this job from your profile only. You check each one before it goes anywhere.'
export const WRITE_RESUME = 'Write resume'
export const DOWNLOAD = 'Download'
export const WRITE_AGAIN = 'Write it again'
export const COMPARE = 'Compare with the previous version'
export const droppedLines = (n: number) =>
  `${n} ${n === 1 ? 'line' : 'lines'} Claude suggested ${n === 1 ? 'was' : 'were'} left out because your profile doesn't support ${n === 1 ? 'it' : 'them'}.`
export const leftOutTitle = (n: number) => `Left out, and why (${n})`
export const LEFT_OUT_INTRO =
  'Claude suggested these lines, and the check left them out. If one is true, add the fact to your profile in your own words and write the resume again.'
export const ADD_TO_PROFILE = 'Add this to your profile'
export const UNDO = 'Undo'
export const LINE_REMOVED = 'Line removed'
export const LINE_MOVED = 'Line moved'
export const addToProfileLabel = (line: string) => `Add this to your profile: ${line}`
export const CONFIRM_BEFORE_SENDING = 'Confirm before sending'
export const HEADER_UNCONFIRMED = "Your name and contact details aren't confirmed yet."
export const ORPHANS = "Lines that can't be sent"

// Leaving things off one resume (#72). The person's choice only: nothing here suggests what to leave out.
export const LEAVE_OUT = 'Leave out'
export const LEAVE_OUT_DATES = 'Leave out dates'
export const LEAVE_OUT_YEAR = 'Leave out year'
export const FOLD_EARLIER = 'Fold this and older roles'
export const BRING_BACK = 'Bring back'
export const LEFT_OUT_BY_YOU = 'Left out by you'
export const LEFT_OUT_BY_YOU_HINT =
  'These stay in your profile and in fit reads, exactly as they are. Only this resume leaves them out.'
/** One choice in the "Left out by you" list, in the record's own words. */
export const leftOutItem = (item: {
  what: 'record' | 'dates' | 'fold'
  kind: 'position' | 'education' | 'credential'
  label: string
  count?: number
}): string => {
  if (item.what === 'fold') {
    const n = item.count ?? 0
    return `${n} ${n === 1 ? 'role' : 'roles'} from ${item.label} on, shown under Earlier Experience without dates`
  }
  if (item.what === 'dates') return item.kind === 'position' ? `Dates of ${item.label}` : `Year of ${item.label}`
  const kind = { position: 'Role', education: 'Education', credential: 'Certification' }[item.kind]
  return `${kind}: ${item.label}`
}
/** Said to screen readers after a choice, and in the download dialog. */
export const LEFT_OFF = 'Left off this resume. It stays in your profile.'
export const BROUGHT_BACK = 'Back on this resume.'
export const leftOutInDownload = (n: number) =>
  `You left ${n} ${n === 1 ? 'thing' : 'things'} off this resume. Bring ${n === 1 ? 'it' : 'them'} back on the resume screen.`

// LineEditor
/** Read out for a line with the margin mark: it rests on a fact the person has not confirmed. */
export const NOT_CONFIRMED_LINE = "Rests on a fact you haven't confirmed."
export const LINE_RESTS_ON = 'What this line rests on'
export const CONFIRM = 'Confirm'
export const EDIT_THIS_LINE = 'Edit this line'
export const DONE = 'Done'
export const CHANGE_BACK = 'Change it back'
export const NOT_IN_DOWNLOAD = 'Not in the download'
export const EDIT = 'Edit'
export const MOVE_UP = 'Move up'
export const MOVE_DOWN = 'Move down'
export const REMOVE = 'Remove'
/** A line's action for a screen reader: "Move up: Led the…". */
export const actionOn = (action: string, line: string) => `${action}: ${line}`

// DownloadDrawer
export const NOT_STARTED = "The download didn't start. Try again."
export const NO_MAKER = "CareerOS couldn't load what it needs to make this file. Check your connection and try again."
export const TWO_PAGES = 'This runs over two pages. Remove a few lines.'
export const NO_PDF_NAME = "PDF can't show some characters in your name. Download Word instead."
export const NO_PDF_LINE = "PDF can't show some characters in this resume. Download Word instead."
export const confirmCount = (n: number) =>
  `${n} ${n === 1 ? 'line needs' : 'lines need'} confirming before you send this`
export const DOWNLOAD_TITLE = 'Download your resume'
export const DOWNLOAD_WORD = 'Download Word'
export const DOWNLOAD_PDF = 'Download PDF'
/** Word is the default: it is the accessible file and the one screening systems read best (#68). */
export const WORD_HINT = 'The accessible format, with real headings and lists. Applicant systems read it best.'
export const PDF_HINT = "For email and print. It isn't tagged, so a screen reader gets no headings from it."
export const savedAs = (name: string) => `Saved ${name}`
export const PARSER_PREVIEW = 'What an applicant system reads'
export const PARSER_PREVIEW_HINT = 'The text in both files, line by line, the way a resume parser takes it in.'

// Said to screen readers (see ui/Announcer.tsx)
export const RESUME_WRITTEN = 'Claude has written your resume. Check each line before you send it.'

// Things a reader may ask about, offered while tailoring (PRD 6.5, #206)
export const readerMayAsk = (n: number) =>
  n === 1
    ? 'Your dates have 1 thing a reader may ask about. You decide what, if anything, to say.'
    : `Your dates have ${n} things a reader may ask about. You decide what, if anything, to say.`
export const SEE_THEM = 'See them'
export const seeThemLabel = 'See the things a reader may ask about, in this job’s conversation'

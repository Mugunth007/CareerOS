// When Today shows "Back up your data" (#290): every 30 days, once there is something to lose.
import { daysBetween } from '../../domain/days'
import type { Prefs } from '../../model/types'

/** Days between reminders, counted from the last backup and from the last "Not now" (or the first start). */
const BACKUP_EVERY_DAYS = 30

/**
 * Whether to remind the person to back up on `today` ('YYYY-MM-DD'): they have a record or a job, and both the last
 * backup (if there was one) and `backupRemindFrom` are 30 or more days ago. With no `backupRemindFrom` yet, never.
 */
export function backupDue(prefs: Prefs, hasData: boolean, today: string): boolean {
  if (!hasData) return false
  const since = (day: string | undefined) => (daysBetween(day, today) ?? -1) >= BACKUP_EVERY_DAYS
  return since(prefs.backupRemindFrom) && (!prefs.lastBackupAt || since(prefs.lastBackupAt))
}

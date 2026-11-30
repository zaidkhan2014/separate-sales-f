import { cn } from '@/lib/cn'

/**
 * Muted “disabled” look for leads already claimed by another agent.
 * Uses color (not opacity) so Manage/Open links can stay full-contrast.
 */
export function claimedLeadRowClass(alreadyClaimed: boolean | null | undefined) {
  return alreadyClaimed ? 'bg-slate-50 text-slate-400 [&_img]:opacity-50' : ''
}

/** Keep Manage/Open links readable and clickable on muted claimed rows. */
export const claimedLeadActionLinkClass = cn('underline text-slate-900')

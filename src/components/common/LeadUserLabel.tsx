import { SubscribedBadge } from '@/components/common/SubscribedBadge'
import { cn } from '@/lib/cn'

interface LeadUserLabelProps {
  userId: string | null | undefined
  label?: string | null
  subscribed?: boolean | null
  className?: string
}

export function LeadUserLabel({ userId, label, subscribed, className }: LeadUserLabelProps) {
  if (!userId) {
    return <span className={cn('text-slate-400', className)}>{label ?? '--'}</span>
  }

  return (
    <span className={cn('inline-flex max-w-full items-center gap-1.5', className)}>
      <span className="min-w-0 truncate text-slate-900">{label ?? userId}</span>
      <SubscribedBadge subscribed={subscribed} />
    </span>
  )
}

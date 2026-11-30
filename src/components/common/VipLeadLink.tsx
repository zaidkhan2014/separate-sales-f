import { Link } from 'react-router-dom'
import { SubscribedBadge } from '@/components/common/SubscribedBadge'
import { cn } from '@/lib/cn'
import { routes } from '@/router/paths'

interface VipLeadLinkProps {
  userId: string | null | undefined
  label?: string | null
  subscribed?: boolean | null
  className?: string
}

export function VipLeadLink({ userId, label, subscribed, className }: VipLeadLinkProps) {
  if (!userId) {
    return <span className={cn('text-slate-400', className)}>{label ?? '--'}</span>
  }

  return (
    <span className={cn('inline-flex max-w-full items-center gap-1.5', className)}>
      <Link className="min-w-0 truncate text-slate-900 underline" to={routes.vipLeadDetail(userId)}>
        {label ?? userId}
      </Link>
      <SubscribedBadge subscribed={subscribed} />
    </span>
  )
}

import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { VipLeadLink } from '@/components/common/VipLeadLink'
import { LeadPhotoThumb } from '@/components/sales/LeadPhotoThumb'
import { claimedLeadActionLinkClass, claimedLeadRowClass } from '@/components/sales/leadRowStyles'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminVipFollowUps } from '@/hooks/api/useAdminVip'
import { routes } from '@/router/paths'
import { cn } from '@/lib/cn'
import { formatDateTime } from '@/utils/format'

const PAGE_SIZE = 20
const buckets = ['due_today', 'overdue', 'upcoming'] as const
const bucketLabels: Record<(typeof buckets)[number], string> = {
  due_today: 'Due today',
  overdue: 'Overdue',
  upcoming: 'Next 7 days',
}

export default function VipFollowUpsPage() {
  const [bucket, setBucket] = useState<(typeof buckets)[number]>('due_today')
  const [assignedToMe, setAssignedToMe] = useState(true)
  const [page, setPage] = useState(0)

  const filters = useMemo(
    () => ({
      bucket,
      assignedToMe: assignedToMe || undefined,
      page,
      size: PAGE_SIZE,
    }),
    [assignedToMe, bucket, page],
  )

  const query = useAdminVipFollowUps(filters)
  const totalPages = Math.max(1, Math.ceil((query.data?.total ?? 0) / PAGE_SIZE))

  return (
    <section className="min-w-0 space-y-4">
      <PageHeader title="VIP Follow-ups" description="Your VIP consultation follow-ups. Days follow IST (India time)." />
      <div className="flex flex-wrap gap-2">
        {buckets.map((item) => (
          <button
            key={item}
            type="button"
            className={cn(
              'rounded-full border px-3 py-1 text-sm',
              bucket === item ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 text-slate-600',
            )}
            onClick={() => {
              setBucket(item)
              setPage(0)
            }}
          >
            {bucketLabels[item]}
          </button>
        ))}
        <button
          type="button"
          className={cn(
            'rounded-full border px-3 py-1 text-sm',
            assignedToMe ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 text-slate-600',
          )}
          onClick={() => {
            setAssignedToMe((v) => !v)
            setPage(0)
          }}
        >
          My leads only
        </button>
      </div>

      <QueryFeedback loading={false} error={query.error} onRetry={() => void query.refetch()} />
      {query.isLoading ? <Skeleton className="h-40 w-full" /> : null}

      {!query.isLoading && !query.data?.items.length ? (
        <EmptyState title="No follow-ups in this bucket." />
      ) : null}

      {query.data?.items.length ? (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-3 py-2">Lead</th>
                  <th className="px-3 py-2">Photo</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">VIP plan</th>
                  <th className="px-3 py-2">Already claimed</th>
                  <th className="px-3 py-2">Follow-up</th>
                  <th className="px-3 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {query.data.items.map((lead) => (
                  <tr
                    key={lead.userId}
                    className={cn(
                      'border-t border-slate-100 align-top',
                      claimedLeadRowClass(lead.alreadyClaimed),
                    )}
                  >
                    <td className="px-3 py-2">
                      <VipLeadLink
                        userId={lead.userId}
                        label={lead.fullName ?? lead.userId}
                        subscribed={lead.subscribed}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <LeadPhotoThumb
                        url={lead.primaryImageUrl}
                        alt={`${lead.fullName ?? lead.userId} photo`}
                      />
                    </td>
                    <td className="px-3 py-2">{lead.status}</td>
                    <td className="px-3 py-2">{lead.vipTitle ?? '--'}</td>
                    <td className="px-3 py-2">{lead.alreadyClaimed ? 'Yes' : '--'}</td>
                    <td className="px-3 py-2">{formatDateTime(lead.followUpAt)}</td>
                    <td className="px-3 py-2">
                      <Link className={claimedLeadActionLinkClass} to={routes.vipLeadDetail(lead.userId)}>
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : null}

      <div className="flex items-center justify-between text-sm text-slate-500">
        <p>
          Page {page + 1} of {totalPages}
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-50"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Previous
          </button>
          <button
            type="button"
            className="rounded-lg border border-slate-200 px-3 py-2 disabled:opacity-50"
            disabled={page + 1 >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}

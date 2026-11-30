import { useState } from 'react'
import type { UseQueryResult } from '@tanstack/react-query'
import type { AdminSalesAgentPerformanceResponse } from '@/api/types'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { ADMIN_SALES_STATUSES } from '@/pages/sales/salesConstants'
import { toUtcIso } from '@/utils/date'
import { formatDateTime, formatNumber, formatPercent } from '@/utils/format'

type PerformanceRange = { start?: string; end?: string }

interface MyPerformancePanelProps {
  title: string
  description: string
  usePerformance: (filters: PerformanceRange) => UseQueryResult<AdminSalesAgentPerformanceResponse>
}

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-xs uppercase text-slate-500">{label}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold text-slate-900">{value}</p>
        {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
      </CardContent>
    </Card>
  )
}

/** The signed-in employee's own metrics (the API is called with scope=self). */
export function MyPerformancePanel({ title, description, usePerformance }: MyPerformancePanelProps) {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const query = usePerformance({ start: toUtcIso(start), end: toUtcIso(end) })
  const me = query.data?.items[0]

  return (
    <section className="min-w-0 space-y-4">
      <PageHeader title={title} description={description} />

      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="block text-sm text-slate-600">
          <span className="mb-1 block font-medium">Activity from (IST)</span>
          <Input type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="block text-sm text-slate-600">
          <span className="mb-1 block font-medium">Activity to (IST)</span>
          <Input type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
      </div>
      <p className="text-xs text-slate-500">
        Claimed, calls, interested, converted and activity counts use the date range (all time when empty).
        Pipeline and follow-ups are your current assigned leads.
      </p>

      <QueryFeedback loading={false} error={query.error} onRetry={() => void query.refetch()} />
      {query.isLoading ? <Skeleton className="h-40 w-full" /> : null}
      {!query.isLoading && !query.error && !me ? <EmptyState title="No performance data." /> : null}

      {me ? (
        <>
          <h2 className="text-sm font-semibold text-slate-700">Activity in range</h2>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
            <Metric label="Claimed" value={formatNumber(me.claimedCount)} />
            <Metric label="Calls" value={formatNumber(me.callsCount)} />
            <Metric label="Interested" value={formatNumber(me.interestedCount)} />
            <Metric label="Converted" value={formatNumber(me.convertedCount)} />
            <Metric
              label="Avg min to 1st call"
              value={me.avgMinutesToFirstCall != null ? formatNumber(me.avgMinutesToFirstCall) : '--'}
            />
            <Metric label="Notes added" value={formatNumber(me.notesAdded)} />
            <Metric label="Status changes" value={formatNumber(me.statusChanges)} />
            <Metric label="Follow-ups set" value={formatNumber(me.followUpsSet)} />
            <Metric label="Communications" value={formatNumber(me.communicationsLogged)} />
            <Metric label="Released" value={formatNumber(me.releasedCount)} />
          </div>

          <h2 className="text-sm font-semibold text-slate-700">Current pipeline</h2>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
            <Metric label="Assigned leads" value={formatNumber(me.assignedLeads)} />
            <Metric label="Live pipeline" value={formatNumber(me.livePipelineCount)} hint="Excludes converted / not interested" />
            <Metric label="Conversion rate" value={formatPercent(me.conversionRate)} />
            <Metric label="Due today (IST)" value={formatNumber(me.dueTodayFollowUps)} />
            <Metric label="Overdue" value={formatNumber(me.overdueFollowUps)} />
            <Metric label="Next 7 days" value={formatNumber(me.upcomingFollowUps)} />
            <Metric label="Last activity" value={formatDateTime(me.lastActivityAt)} />
          </div>

          <Card>
            <CardContent className="overflow-x-auto p-0">
              <table className="min-w-full border-collapse text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    {ADMIN_SALES_STATUSES.map((status) => (
                      <th key={status} className="px-3 py-2 whitespace-nowrap">
                        {status.replace(/_/g, ' ').toLowerCase()}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-t border-slate-100">
                    {ADMIN_SALES_STATUSES.map((status) => (
                      <td key={status} className="px-3 py-2">
                        {formatNumber(me.statusCounts[status] ?? 0)}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </CardContent>
          </Card>
        </>
      ) : null}
    </section>
  )
}

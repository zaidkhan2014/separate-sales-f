import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Alert } from '@/components/ui/alert'
import { PageHeader } from '@/components/common/PageHeader'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { VipLeadLink } from '@/components/common/VipLeadLink'
import { BankTransferSubscribeCard } from '@/components/subscriptions/BankTransferSubscribeCard'
import { UserProfileDetailSections } from '@/components/users/UserProfileDetailSections'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import type { AdminSalesOutcomeReason, AdminSalesStatus } from '@/api/types'
import { useAuth } from '@/features/auth/useAuth'
import { getStaffEmployeeId, isSalesManagerOrAbove } from '@/features/auth/session'
import {
  useAdminVipLeadDetail,
  useAssignVipLead,
  useClaimVipLead,
  useReleaseVipLead,
  useUpdateVipFollowUp,
  useUpdateVipNote,
  useUpdateVipStatus,
} from '@/hooks/api/useAdminVip'
import {
  ADMIN_SALES_OUTCOME_REASONS,
  ADMIN_SALES_STATUSES,
  statusRequiresOutcomeReason,
} from '@/pages/sales/salesConstants'
import { routes } from '@/router/paths'
import { toDatetimeLocalInput, toUtcIso } from '@/utils/date'
import { formatDateTime, formatNumber } from '@/utils/format'
import { getInitialsFromFullName, getPrimaryGalleryImageUrl } from '@/utils/profileMedia'

type VipDetailLocationState = {
  vipListSearch?: string
}

function vipListSearchForLink(raw?: string): string {
  if (!raw) return ''
  return raw.startsWith('?') ? raw.slice(1) : raw
}

function formatInr(value: number | null | undefined): string {
  if (value == null) return '--'
  return `₹${formatNumber(value)}`
}

function syncDetailForms(data: {
  status: string
  lastCalledAt: string | null
  followUpAt: string | null
  outcomeReason: AdminSalesOutcomeReason | null
}): {
  status: AdminSalesStatus
  lastCalledAt: string
  followUpAt: string
  outcomeReason: AdminSalesOutcomeReason | ''
} {
  return {
    status: data.status as AdminSalesStatus,
    lastCalledAt: toDatetimeLocalInput(data.lastCalledAt ?? undefined),
    followUpAt: toDatetimeLocalInput(data.followUpAt ?? undefined),
    outcomeReason: data.outcomeReason ?? '',
  }
}

export default function VipLeadDetailPage() {
  const { userId } = useParams<{ userId: string }>()
  const location = useLocation()
  const { session } = useAuth()
  const state = location.state as VipDetailLocationState | null
  const backSearch = vipListSearchForLink(state?.vipListSearch)

  const query = useAdminVipLeadDetail(userId)
  const updateStatus = useUpdateVipStatus(userId ?? '')
  const updateNote = useUpdateVipNote(userId ?? '')
  const updateFollowUp = useUpdateVipFollowUp(userId ?? '')
  const claimLead = useClaimVipLead(userId ?? '')
  const releaseLead = useReleaseVipLead(userId ?? '')
  const assignLead = useAssignVipLead(userId ?? '')

  const [status, setStatus] = useState<AdminSalesStatus>('CALL_REMAINING')
  const [outcomeReason, setOutcomeReason] = useState<AdminSalesOutcomeReason | ''>('')
  const [lastCalledAt, setLastCalledAt] = useState('')
  const [note, setNote] = useState('')
  const [followUpAt, setFollowUpAt] = useState('')
  const [assignEmployeeId, setAssignEmployeeId] = useState('')
  const [actionError, setActionError] = useState<string | null>(null)

  const employeeId = getStaffEmployeeId()
  const canAssign = isSalesManagerOrAbove(session)

  useEffect(() => {
    if (!query.data) return
    const synced = syncDetailForms(query.data)
    setStatus(synced.status)
    setLastCalledAt(synced.lastCalledAt)
    setFollowUpAt(synced.followUpAt)
    setOutcomeReason(synced.outcomeReason)
  }, [query.data])

  const isBusy =
    updateStatus.isPending ||
    updateNote.isPending ||
    updateFollowUp.isPending ||
    claimLead.isPending ||
    releaseLead.isPending ||
    assignLead.isPending ||
    query.isRefetching

  const profile = query.data?.profile
  const mainImageUrl = profile ? getPrimaryGalleryImageUrl(profile) : null
  const displayName = profile?.basicDetails?.fullName?.trim() || profile?.userId || userId
  const photoAlt = displayName ? `Profile photo for ${displayName}` : 'Profile photo'

  const showOutcomeReason = statusRequiresOutcomeReason(status)
  const alreadyClaimed = Boolean(query.data?.alreadyClaimed)
  const writeLocked = alreadyClaimed && !canAssign
  const canClaim =
    query.data &&
    (query.data.status === 'CALL_REMAINING' || query.data.status === 'IN_PROCESS') &&
    !alreadyClaimed
  const canRelease = Boolean(query.data?.assignedToAdminId) && (!alreadyClaimed || canAssign)

  async function runAction(action: () => Promise<unknown>) {
    setActionError(null)
    try {
      await action()
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Action failed')
    }
  }

  return (
    <section className="min-w-0 space-y-4">
      <PageHeader title="VIP Lead Detail" description={`Manage VIP consultation lead for ${userId ?? '--'}.`} />
      <Link to={{ pathname: routes.vip, search: backSearch }} className="text-sm text-slate-700 underline">
        Back to VIP Customers
      </Link>

      {actionError ? <Alert className="border-red-200 bg-red-50 text-red-700">{actionError}</Alert> : null}

      <QueryFeedback loading={false} error={query.error} onRetry={() => void query.refetch()} />
      {query.isLoading ? <Skeleton className="h-80 w-full" /> : null}

      {query.data ? (
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={isBusy || !canClaim}
              onClick={() => runAction(() => claimLead.mutateAsync())}
            >
              Claim lead
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isBusy || !canRelease}
              onClick={() => runAction(() => releaseLead.mutateAsync())}
            >
              Release to pool
            </Button>
          </div>

          {alreadyClaimed ? (
            <Alert className="border-amber-200 bg-amber-50 text-amber-900">
              {writeLocked
                ? 'Already claimed — profile is view-only. You cannot edit this lead.'
                : 'Already claimed by another agent.'}
            </Alert>
          ) : null}

          <div className="flex min-w-0 flex-col gap-6 lg:flex-row lg:items-start">
            <div className="mx-auto w-full max-w-full min-w-0 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 sm:max-w-md lg:mx-0 lg:w-80">
              <div className="aspect-square w-full">
                {mainImageUrl ? (
                  <img src={mainImageUrl} alt={photoAlt} className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center p-6 text-center text-lg font-medium text-slate-500">
                    {getInitialsFromFullName(profile?.basicDetails?.fullName ?? null) ?? 'No photo'}
                  </div>
                )}
              </div>
            </div>
            <div className="min-w-0 flex-1 space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>VIP lead</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <Row label="User ID" value={<VipLeadLink userId={query.data.profile.userId} />} />
                  <Row label="Status" value={query.data.status} />
                  <Row label="VIP plan" value={query.data.vipTitle ?? '--'} />
                  <Row label="CTA label" value={query.data.ctaLabel ?? '--'} />
                  <Row label="Request count" value={String(query.data.requestCount ?? '--')} />
                  <Row label="Discounted price" value={formatInr(query.data.discountedPriceInr)} />
                  <Row label="Original price" value={formatInr(query.data.originalPriceInr)} />
                  <Row label="Currency" value={query.data.currency ?? '--'} />
                  <Row label="Already claimed" value={query.data.alreadyClaimed ? 'Yes' : '--'} />
                  <Row label="Claimed at" value={formatDateTime(query.data.claimedAt)} />
                  <Row label="Requested at" value={formatDateTime(query.data.requestedAt)} />
                  <Row label="Last requested" value={formatDateTime(query.data.lastRequestedAt)} />
                  <Row label="Outcome reason" value={query.data.outcomeReason ?? '--'} />
                  <Row label="Converted at" value={formatDateTime(query.data.convertedAt)} />
                  <Row label="Latest note" value={query.data.note || '--'} />
                  <Row label="Follow-up at" value={formatDateTime(query.data.followUpAt)} />
                  <Row label="Last called at" value={formatDateTime(query.data.lastCalledAt)} />
                  <Row label="Lead created" value={formatDateTime(query.data.createdAt)} />
                  <Row label="Lead updated" value={formatDateTime(query.data.updatedAt)} />
                </CardContent>
              </Card>
            </div>
          </div>

          <BankTransferSubscribeCard userId={userId ?? ''} />

          <Card className="min-w-0">
            <CardHeader>
              <CardTitle>Full profile</CardTitle>
            </CardHeader>
            <CardContent>
              <UserProfileDetailSections profile={query.data.profile} />
            </CardContent>
          </Card>

          <div className="grid gap-4 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Select
                  value={status}
                  onChange={(event) => setStatus(event.target.value as AdminSalesStatus)}
                  disabled={isBusy || writeLocked}
                >
                  {ADMIN_SALES_STATUSES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </Select>
                {showOutcomeReason ? (
                  <Select
                    value={outcomeReason}
                    onChange={(event) => setOutcomeReason(event.target.value as AdminSalesOutcomeReason)}
                    disabled={isBusy || writeLocked}
                    aria-label="Outcome reason"
                  >
                    <option value="">Select outcome reason…</option>
                    {ADMIN_SALES_OUTCOME_REASONS.map((reason) => (
                      <option key={reason} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </Select>
                ) : null}
                <Input
                  type="datetime-local"
                  value={lastCalledAt}
                  onChange={(event) => setLastCalledAt(event.target.value)}
                  disabled={isBusy || writeLocked}
                  aria-label="Last called at"
                />
                <p className="text-xs text-slate-500">
                  Leave last called empty for ALREADY_CALLED or CALL_NOT_PICKED — server stamps current time.
                </p>
                <Button
                  disabled={isBusy || writeLocked || (showOutcomeReason && !outcomeReason)}
                  onClick={() =>
                    runAction(() =>
                      updateStatus.mutateAsync({
                        status,
                        lastCalledAt: toUtcIso(lastCalledAt) ?? null,
                        outcomeReason: showOutcomeReason ? outcomeReason || null : null,
                      }),
                    )
                  }
                >
                  Update Status
                </Button>

                <Input
                  placeholder="Write note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  disabled={isBusy || writeLocked}
                />
                <p className="text-xs text-slate-500">
                  Notes are saved as employeeId: <strong>{employeeId ?? '(sign in as staff)'}</strong>
                </p>
                <Button
                  disabled={isBusy || writeLocked || note.trim().length === 0}
                  onClick={() =>
                    runAction(() =>
                      updateNote.mutateAsync({
                        note,
                        adminUserId: employeeId,
                      }),
                    )
                  }
                >
                  Save Note
                </Button>

                <Input
                  type="datetime-local"
                  value={followUpAt}
                  onChange={(event) => setFollowUpAt(event.target.value)}
                  disabled={isBusy || writeLocked}
                  aria-label="Follow-up at"
                />
                <div className="flex gap-2">
                  <Button
                    disabled={isBusy || writeLocked}
                    onClick={() =>
                      runAction(() =>
                        updateFollowUp.mutateAsync({
                          followUpAt: toUtcIso(followUpAt) ?? null,
                        }),
                      )
                    }
                  >
                    Save Follow-up
                  </Button>
                  <Button
                    disabled={isBusy || writeLocked}
                    variant="outline"
                    onClick={() => runAction(() => updateFollowUp.mutateAsync({ followUpAt: null }))}
                  >
                    Clear
                  </Button>
                </div>

                {canAssign ? (
                  <>
                    <Input
                      placeholder="Assign to employeeId (empty to unassign)"
                      value={assignEmployeeId}
                      onChange={(event) => setAssignEmployeeId(event.target.value)}
                      disabled={isBusy || writeLocked}
                    />
                    <Button
                      disabled={isBusy || writeLocked}
                      variant="outline"
                      onClick={() =>
                        runAction(() =>
                          assignLead.mutateAsync({
                            assignedToAdminId: assignEmployeeId.trim() || null,
                          }),
                        )
                      }
                    >
                      Assign lead
                    </Button>
                  </>
                ) : null}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Note History</CardTitle>
              </CardHeader>
              <CardContent>
                {!query.data.notes.length ? (
                  <p className="text-sm text-slate-500">No notes available.</p>
                ) : (
                  <div className="space-y-2">
                    {query.data.notes.map((entry) => (
                      <div
                        key={`${entry.createdAt}-${entry.text}`}
                        className="rounded-lg border border-slate-200 p-3 text-sm"
                      >
                        <p className="text-slate-900">{entry.text}</p>
                        <p className="mt-1 text-xs text-slate-500">
                          {entry.adminUserId ?? 'unknown'} — {formatDateTime(entry.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      ) : null}
    </section>
  )
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1 border-b border-slate-100 pb-2 text-sm sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="min-w-0 shrink-0 text-slate-500">{label}</span>
      <span className="min-w-0 break-words text-left font-medium text-slate-900 sm:max-w-[65%] sm:text-right">
        {value || '--'}
      </span>
    </div>
  )
}

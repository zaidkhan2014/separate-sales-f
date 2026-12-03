import { useMemo, useState } from 'react'
import { Alert } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { AdminSubscriptionGrantResponse } from '@/api/types'
import { useAdminGrantablePlans, useGrantBankTransfer } from '@/hooks/api/useAdminSubscriptions'
import { formatDateTime } from '@/utils/format'

const PERIOD_LABELS: Record<string, string> = {
  WEEKLY: 'Weekly',
  MONTHLY: 'Monthly',
}

interface BankTransferSubscribeCardProps {
  userId: string
  className?: string
}

/**
 * Subscribes a user via bank transfer (`POST /api/admin/subscriptions/{userId}/grant`). Plans come from the
 * paywall (Weekly / Monthly x Basic / Plus / Serious). Without an end date the backend ends the grant after one
 * billing period.
 */
export function BankTransferSubscribeCard({ userId, className }: BankTransferSubscribeCardProps) {
  const plansQuery = useAdminGrantablePlans()
  const grant = useGrantBankTransfer(userId)

  const [period, setPeriod] = useState('')
  const [planId, setPlanId] = useState('')
  const [reference, setReference] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<AdminSubscriptionGrantResponse | null>(null)

  const periods = useMemo(
    () => (plansQuery.data?.periods ?? []).filter((group) => group.plans.length > 0),
    [plansQuery.data],
  )
  const activePeriod = period || periods[0]?.period || ''
  const planOptions = useMemo(
    () =>
      [...(periods.find((group) => group.period === activePeriod)?.plans ?? [])].sort(
        (a, b) => a.displayOrder - b.displayOrder,
      ),
    [periods, activePeriod],
  )
  const selectedPlan = planOptions.find((plan) => plan.id === planId) ?? null

  async function handleGrant() {
    if (!selectedPlan) return
    const periodLabel = PERIOD_LABELS[activePeriod] ?? activePeriod
    const confirmed = window.confirm(
      `Subscribe user ${userId} to ${selectedPlan.name} (${periodLabel}) via bank transfer? This gives them paid access.`,
    )
    if (!confirmed) return
    setError(null)
    setResult(null)
    try {
      const response = await grant.mutateAsync({
        planId: selectedPlan.id,
        reference: reference.trim() || undefined,
        note: note.trim() || undefined,
      })
      setResult(response)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to grant subscription')
    }
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>Subscribe via bank transfer</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {plansQuery.isLoading ? <p className="text-slate-500">Loading plans...</p> : null}
        {plansQuery.isError ? (
          <Alert className="border-red-200 bg-red-50 text-red-700">
            {plansQuery.error instanceof Error ? plansQuery.error.message : 'Failed to load plans'}
          </Alert>
        ) : null}

        {periods.length > 0 ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Paywall</span>
                <Select
                  aria-label="Paywall period"
                  value={activePeriod}
                  onChange={(event) => {
                    setPeriod(event.target.value)
                    setPlanId('')
                  }}
                  disabled={grant.isPending}
                >
                  {periods.map((group) => (
                    <option key={group.period} value={group.period}>
                      {PERIOD_LABELS[group.period] ?? group.period}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Plan</span>
                <Select
                  aria-label="Plan"
                  value={planId}
                  onChange={(event) => setPlanId(event.target.value)}
                  disabled={grant.isPending}
                >
                  <option value="">Select plan</option>
                  {planOptions.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name}
                    </option>
                  ))}
                </Select>
              </label>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                aria-label="Payment reference"
                placeholder="Payment reference / UTR (optional)"
                value={reference}
                onChange={(event) => setReference(event.target.value)}
                disabled={grant.isPending}
              />
              <Input
                aria-label="Note"
                placeholder="Note (optional)"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                disabled={grant.isPending}
              />
            </div>
            <Button onClick={() => void handleGrant()} disabled={!selectedPlan || grant.isPending}>
              {grant.isPending ? 'Granting...' : 'Grant subscription'}
            </Button>
          </>
        ) : null}

        {error ? <Alert className="border-red-200 bg-red-50 text-red-700">{error}</Alert> : null}
        {result ? (
          <Alert className="border-emerald-200 bg-emerald-50 text-emerald-800">
            Subscribed to {result.planName} until {formatDateTime(result.endAt)}.
          </Alert>
        ) : null}
      </CardContent>
    </Card>
  )
}

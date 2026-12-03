import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { BankTransferSubscribeCard } from '@/components/subscriptions/BankTransferSubscribeCard'

const mutateAsync = vi.fn()
let plansState: { data?: unknown; isLoading: boolean; isError: boolean; error: Error | null }
let pending = false

vi.mock('@/hooks/api/useAdminSubscriptions', () => ({
  useAdminGrantablePlans: () => plansState,
  useGrantBankTransfer: () => ({ mutateAsync, isPending: pending }),
}))

const plans = {
  periods: [
    {
      period: 'WEEKLY',
      plans: [
        { id: 'w-plus', name: 'Plus Weekly', displayOrder: 2, tierRank: 2, billingPeriod: 'WEEKLY', billingPeriodCount: 1, tierCode: 'PLUS' },
        { id: 'w-basic', name: 'Basic Weekly', displayOrder: 1, tierRank: 1, billingPeriod: 'WEEKLY', billingPeriodCount: 1, tierCode: 'BASIC' },
      ],
    },
    {
      period: 'MONTHLY',
      plans: [
        { id: 'm-basic', name: 'Basic Monthly', displayOrder: 1, tierRank: 1, billingPeriod: 'MONTHLY', billingPeriodCount: 1, tierCode: 'BASIC' },
      ],
    },
  ],
}

describe('BankTransferSubscribeCard', () => {
  beforeEach(() => {
    mutateAsync.mockReset()
    pending = false
    plansState = { data: plans, isLoading: false, isError: false, error: null }
    vi.spyOn(window, 'confirm').mockReturnValue(true)
  })

  it('lists plans of the selected period ordered by displayOrder, and switches period', () => {
    render(<BankTransferSubscribeCard userId="u1" />)

    const planSelect = screen.getByLabelText('Plan') as HTMLSelectElement
    expect(Array.from(planSelect.options).map((o) => o.text)).toEqual(['Select plan', 'Basic Weekly', 'Plus Weekly'])

    fireEvent.change(screen.getByLabelText('Paywall period'), { target: { value: 'MONTHLY' } })
    expect(Array.from((screen.getByLabelText('Plan') as HTMLSelectElement).options).map((o) => o.text)).toEqual([
      'Select plan',
      'Basic Monthly',
    ])
  })

  it('keeps the grant button disabled until a plan is chosen', () => {
    render(<BankTransferSubscribeCard userId="u1" />)
    expect(screen.getByRole('button', { name: 'Grant subscription' })).toBeDisabled()
  })

  it('confirms then grants the chosen plan with optional reference and note', async () => {
    mutateAsync.mockResolvedValue({ planName: 'Basic Weekly', endAt: '2026-01-08T00:00:00Z' })
    render(<BankTransferSubscribeCard userId="u1" />)

    fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'w-basic' } })
    fireEvent.change(screen.getByLabelText('Payment reference'), { target: { value: ' UTR1 ' } })
    fireEvent.change(screen.getByLabelText('Note'), { target: { value: '' } })
    fireEvent.click(screen.getByRole('button', { name: 'Grant subscription' }))

    await waitFor(() =>
      expect(mutateAsync).toHaveBeenCalledWith({ planId: 'w-basic', reference: 'UTR1', note: undefined }),
    )
    expect(window.confirm).toHaveBeenCalled()
    expect(await screen.findByText(/Subscribed to Basic Weekly/)).toBeInTheDocument()
  })

  it('does not call the API when the confirmation is cancelled', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    render(<BankTransferSubscribeCard userId="u1" />)

    fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'w-basic' } })
    fireEvent.click(screen.getByRole('button', { name: 'Grant subscription' }))

    expect(mutateAsync).not.toHaveBeenCalled()
  })

  it('shows the API error message on failure', async () => {
    mutateAsync.mockRejectedValue(new Error('User already has an active App Store / Play subscription'))
    render(<BankTransferSubscribeCard userId="u1" />)

    fireEvent.change(screen.getByLabelText('Plan'), { target: { value: 'w-basic' } })
    fireEvent.click(screen.getByRole('button', { name: 'Grant subscription' }))

    expect(await screen.findByText(/active App Store \/ Play subscription/)).toBeInTheDocument()
  })

  it('shows an error and no form when plans fail to load', () => {
    plansState = { data: undefined, isLoading: false, isError: true, error: new Error('boom') }
    render(<BankTransferSubscribeCard userId="u1" />)

    expect(screen.getByText('boom')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Grant subscription' })).not.toBeInTheDocument()
  })
})

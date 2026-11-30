import { describe, expect, it } from 'vitest'
import { salesSummaryMetricLabel } from '@/pages/sales/salesConstants'
import { formatDateTime, formatPercent } from '@/utils/format'

describe('salesSummaryMetricLabel', () => {
  it('labels keys from every sales surface', () => {
    expect(salesSummaryMetricLabel('sales_assigned_total')).toBe('Leads in CRM')
    expect(salesSummaryMetricLabel('active_sales_live_pipeline')).toBe('Live pipeline')
    expect(salesSummaryMetricLabel('deleted_sales_follow_up_upcoming')).toBe('Follow-up next 7 days')
    expect(salesSummaryMetricLabel('sales_call_back_later')).toBe('Call back later')
  })

  it('falls back to a readable key', () => {
    expect(salesSummaryMetricLabel('sales_something_new')).toBe('something new')
  })
})

describe('IST formatting', () => {
  it('formats instants in Asia/Kolkata regardless of browser zone', () => {
    // 20:00 UTC is 01:30 IST the next day.
    expect(formatDateTime('2026-03-10T20:00:00Z')).toContain('11 Mar 2026')
  })

  it('formats percentages', () => {
    expect(formatPercent(12.5)).toBe('12.5%')
    expect(formatPercent(null)).toBe('--')
  })
})

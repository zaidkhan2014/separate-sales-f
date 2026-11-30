/** The sales team works in India; CRM timestamps and follow-up buckets are shown in IST. */
export const SALES_TIME_ZONE = 'Asia/Kolkata'

export function formatNumber(value: number) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 }).format(value)
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat('en-IN', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
}

/** Date-only display (e.g. DOB). Accepts `yyyy-MM-dd` (calendar date, no shift) or ISO instant (IST day). */
export function formatDate(value?: string | null) {
  if (!value) {
    return '--'
  }
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value)
  const date = new Date(dateOnly ? `${value}T00:00:00Z` : value)
  if (Number.isNaN(date.getTime())) {
    return '--'
  }
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    timeZone: dateOnly ? 'UTC' : SALES_TIME_ZONE,
  })
}

export function formatDateTime(value?: string | null) {
  if (!value) {
    return '--'
  }
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return '--'
  }
  return date.toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: SALES_TIME_ZONE,
  })
}

export function formatPercent(value: number | null | undefined) {
  if (value == null) {
    return '--'
  }
  return `${formatNumber(value)}%`
}

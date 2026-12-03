import type { AdminSalesOutcomeReason, AdminSalesStatus } from '@/api/types'

export const ADMIN_SALES_STATUSES: AdminSalesStatus[] = [
  'CALL_REMAINING',
  'IN_PROCESS',
  'ALREADY_CALLED',
  'CALL_NOT_PICKED',
  'CALL_BACK_LATER',
  'INTERESTED',
  'NOT_INTERESTED',
  'CONVERTED',
]

export const ADMIN_SALES_STATUS_FILTER_OPTIONS = ['ALL', ...ADMIN_SALES_STATUSES] as const

export const ADMIN_SALES_OUTCOME_REASONS: AdminSalesOutcomeReason[] = [
  'PRICE_ISSUE',
  'NOT_LOOKING_NOW',
  'WRONG_NUMBER',
  'NO_RESPONSE',
  'ALREADY_MARRIED',
  'COMPETITOR',
  'LANGUAGE_BARRIER',
  'OTHER',
]

/** Exact match values for basicDetails.maritalStatus (case-sensitive). */
export const SALES_MARITAL_STATUS_OPTIONS = [
  'Never Married',
  'Divorced',
  'Widowed',
  'Separated',
] as const

export type SalesMaritalStatusOption = (typeof SALES_MARITAL_STATUS_OPTIONS)[number]

const SALES_MARITAL_STATUS_SET = new Set<string>(SALES_MARITAL_STATUS_OPTIONS)

export function parseSalesMaritalStatus(raw: string | null | undefined): string {
  if (!raw) return ''
  return SALES_MARITAL_STATUS_SET.has(raw) ? raw : ''
}

export function parseSalesMaritalStatuses(raw: string[]): string[] {
  const out: string[] = []
  for (const value of raw) {
    const parsed = parseSalesMaritalStatus(value)
    if (parsed && !out.includes(parsed)) out.push(parsed)
  }
  return out
}

/** Exact match values for basicDetails.gender. */
export const SALES_GENDER_OPTIONS = ['Male', 'Female'] as const

const SALES_GENDER_SET = new Set<string>(SALES_GENDER_OPTIONS)

export function parseSalesGenders(raw: string[]): string[] {
  const out: string[] = []
  for (const value of raw) {
    const trimmed = value?.trim()
    if (trimmed && SALES_GENDER_SET.has(trimmed) && !out.includes(trimmed)) {
      out.push(trimmed)
    }
  }
  return out
}

/** Query filter for basicDetails.profileCreatedFor buckets (omit = Any). */
export const PROFILE_CREATED_FOR_FILTER_OPTIONS = [
  { value: 'SELF', label: 'Self' },
  { value: 'NON_SELF', label: 'Non-self' },
] as const

export type ProfileCreatedForFilterOption = (typeof PROFILE_CREATED_FOR_FILTER_OPTIONS)[number]['value']

const PROFILE_CREATED_FOR_FILTER_SET = new Set<string>(
  PROFILE_CREATED_FOR_FILTER_OPTIONS.map((option) => option.value),
)

export function parseProfileCreatedForFilter(raw: string | null | undefined): '' | ProfileCreatedForFilterOption {
  if (!raw) return ''
  return PROFILE_CREATED_FOR_FILTER_SET.has(raw) ? (raw as ProfileCreatedForFilterOption) : ''
}

/** Query filter for profile bio presence (omit = Any). */
export const BIO_FILTER_OPTIONS = [
  { value: 'AVAILABLE', label: 'Available' },
  { value: 'NOT_AVAILABLE', label: 'Not available' },
] as const

export type BioFilterOption = (typeof BIO_FILTER_OPTIONS)[number]['value']

const BIO_FILTER_SET = new Set<string>(BIO_FILTER_OPTIONS.map((option) => option.value))

export function parseBioFilter(raw: string | null | undefined): '' | BioFilterOption {
  if (!raw) return ''
  return BIO_FILTER_SET.has(raw) ? (raw as BioFilterOption) : ''
}

/** Query filter for last known client platform (omit = Any). */
export const PLATFORM_FILTER_OPTIONS = [
  { value: 'ANDROID', label: 'Android' },
  { value: 'IOS', label: 'iOS' },
] as const

export type PlatformFilterOption = (typeof PLATFORM_FILTER_OPTIONS)[number]['value']

const PLATFORM_FILTER_SET = new Set<string>(PLATFORM_FILTER_OPTIONS.map((option) => option.value))

export function parsePlatformFilter(raw: string | null | undefined): '' | PlatformFilterOption {
  if (!raw) return ''
  return PLATFORM_FILTER_SET.has(raw) ? (raw as PlatformFilterOption) : ''
}

/** Query filter: has the profile ever received an interest (omit = Any). */
export const INTEREST_RECEIVED_FILTER_OPTIONS = [
  { value: 'RECEIVED', label: 'Has received interest' },
  { value: 'NONE', label: 'No interest received' },
] as const

export type InterestReceivedFilterOption = (typeof INTEREST_RECEIVED_FILTER_OPTIONS)[number]['value']

const INTEREST_RECEIVED_FILTER_SET = new Set<string>(INTEREST_RECEIVED_FILTER_OPTIONS.map((option) => option.value))

export function parseInterestReceivedFilter(raw: string | null | undefined): '' | InterestReceivedFilterOption {
  if (!raw) return ''
  return INTEREST_RECEIVED_FILTER_SET.has(raw) ? (raw as InterestReceivedFilterOption) : ''
}

/** Summary card labels keyed without the `sales_` / `active_sales_` / `deleted_sales_` prefix. */
export const SALES_SUMMARY_METRIC_LABELS: Record<string, string> = {
  total_leads: 'Total leads',
  assigned_total: 'Leads in CRM',
  live_pipeline: 'Live pipeline',
  call_remaining: 'Call remaining',
  in_process: 'In process',
  already_called: 'Already called',
  call_not_picked: 'Call not picked',
  call_back_later: 'Call back later',
  interested: 'Interested',
  not_interested: 'Not interested',
  converted: 'Converted',
  follow_up_due_today: 'Follow-up due today (IST)',
  follow_up_overdue: 'Follow-up overdue',
  follow_up_upcoming: 'Follow-up next 7 days',
}

const SUMMARY_KEY_PREFIX = /^(active_sales_|deleted_sales_|sales_)/

export function salesSummaryMetricLabel(key: string): string {
  const base = key.replace(SUMMARY_KEY_PREFIX, '')
  return SALES_SUMMARY_METRIC_LABELS[base] ?? base.replace(/_/g, ' ')
}

export const STATUSES_REQUIRING_OUTCOME_REASON: AdminSalesStatus[] = ['NOT_INTERESTED', 'CALL_NOT_PICKED']

export function statusRequiresOutcomeReason(status: AdminSalesStatus): boolean {
  return STATUSES_REQUIRING_OUTCOME_REASON.includes(status)
}

/** Include in GET /sales/leads only when valid (1900–2100): maximum birth year, born on or before Dec 31 */
export function birthYearForLeadsApi(raw: string): number | undefined {
  const t = raw.trim()
  if (!t) return undefined
  if (!/^\d+$/.test(t)) return undefined
  const n = Number(t)
  if (!Number.isInteger(n) || n < 1900 || n > 2100) return undefined
  return n
}

import { useCallback, useEffect, useMemo, useRef } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { EmptyState } from '@/components/common/EmptyState'
import { PageHeader } from '@/components/common/PageHeader'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { LeadUserLabel } from '@/components/common/LeadUserLabel'
import { BioCell } from '@/components/sales/BioCell'
import { LeadPhotoThumb } from '@/components/sales/LeadPhotoThumb'
import { claimedLeadActionLinkClass, claimedLeadRowClass } from '@/components/sales/leadRowStyles'
import { ListFiltersApplyBar } from '@/components/sales/ListFiltersApplyBar'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { MultiSelect } from '@/components/ui/MultiSelect'
import { Select } from '@/components/ui/select'
import { Skeleton } from '@/components/ui/skeleton'
import { GeoLocationFilters } from '@/components/geo/GeoLocationFilters'
import { useAdminSalesLeads, useAdminSalesSummary } from '@/hooks/api/useAdminSales'
import { useDeferredListFilters } from '@/hooks/useDeferredListFilters'
import type { AdminSalesStatus } from '@/api/types'
import { cn } from '@/lib/cn'
import { SalesSavedViews } from '@/pages/sales/SalesSavedViews'
import {
  ADMIN_SALES_STATUS_FILTER_OPTIONS,
  BIO_FILTER_OPTIONS,
  INTEREST_RECEIVED_FILTER_OPTIONS,
  PLATFORM_FILTER_OPTIONS,
  PROFILE_CREATED_FOR_FILTER_OPTIONS,
  SALES_GENDER_OPTIONS,
  SALES_MARITAL_STATUS_OPTIONS,
  birthYearForLeadsApi,
  salesSummaryMetricLabel,
} from '@/pages/sales/salesConstants'
import {
  SALES_EDUCATION_LABELS,
  SALES_PROFESSION_LABELS,
} from '@/pages/sales/salesEducationProfession'
import {
  INDIA_MIN_INCOME_BANDS,
  INTL_MIN_INCOME_BANDS,
} from '@/pages/sales/salesIncomeBands'
import { SALES_CASTE_LABELS, SALES_SECT_LABELS } from '@/pages/sales/salesSectCaste'
import {
  SALES_LIST_SEARCH_STORAGE_KEY,
  activeSalesListPreset,
  parseSalesListSearchParams,
  salesListPresetPatch,
  salesListStateToApiFilters,
  toSalesListSearchParams,
  type SalesListUrlState,
} from '@/pages/sales/salesListSearchParams'
import { routes } from '@/router/paths'
import { formatCompactNumber, formatDate, formatDateTime } from '@/utils/format'

const PAGE_SIZE = 20

export default function SalesPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const parsed = useMemo(() => parseSalesListSearchParams(searchParams), [searchParams])
  const didHydrateFromStorageRef = useRef(false)
  const viewPreset = activeSalesListPreset(parsed)

  const setFilters = useCallback(
    (patch: Partial<SalesListUrlState>) => {
      const next = { ...parsed, ...patch }
      setSearchParams(toSalesListSearchParams(next), { replace: true })
    },
    [parsed, setSearchParams],
  )

  const commitFilters = useCallback(
    (next: SalesListUrlState) => {
      setSearchParams(toSalesListSearchParams(next), { replace: true })
    },
    [setSearchParams],
  )
  const { draft, patchDraft, applyFilters, isDirty } = useDeferredListFilters(parsed, commitFilters)

  useEffect(() => {
    if (location.pathname !== routes.leads) return

    const spStr = searchParams.toString()

    if (!spStr && !didHydrateFromStorageRef.current) {
      let stored: string | null = null
      try {
        stored = sessionStorage.getItem(SALES_LIST_SEARCH_STORAGE_KEY)
      } catch {
        /* ignore */
      }
      if (stored) {
        didHydrateFromStorageRef.current = true
        navigate({ pathname: routes.leads, search: stored }, { replace: true })
        return
      }
    }

    try {
      sessionStorage.setItem(SALES_LIST_SEARCH_STORAGE_KEY, spStr)
    } catch {
      /* ignore quota / private mode */
    }
  }, [location.pathname, navigate, searchParams])

  const filters = useMemo(() => salesListStateToApiFilters(parsed, PAGE_SIZE), [parsed])

  const leadsQuery = useAdminSalesLeads(filters)
  const summaryQuery = useAdminSalesSummary({ start: filters.start, end: filters.end })

  const totalPages = useMemo(() => {
    const total = leadsQuery.data?.total ?? 0
    return Math.max(1, Math.ceil(total / PAGE_SIZE))
  }, [leadsQuery.data?.total])

  return (
    <section className="min-w-0 space-y-4">
      <PageHeader title="Sales" description="Manage lead pipeline, follow-ups, and sales outcomes." />

      <div className="flex flex-wrap gap-2">
        {(['all', 'pool', 'my_leads'] as const).map((preset) => (
          <button
            key={preset}
            type="button"
            className={cn(
              'rounded-full border px-3 py-1 text-sm transition',
              viewPreset === preset
                ? 'border-slate-900 bg-slate-900 text-white'
                : 'border-slate-200 text-slate-600 hover:bg-slate-50',
            )}
            onClick={() => setFilters(salesListPresetPatch(preset))}
          >
            {preset === 'all' ? 'All leads' : preset === 'pool' ? 'Pool' : 'My leads'}
          </button>
        ))}
      </div>

      <Card className="min-w-0">
        <CardHeader>
          <CardTitle>Filters</CardTitle>
          <p className="mt-1 text-sm text-slate-600">
            Use <strong>Pool</strong> for unclaimed leads and <strong>My leads</strong> for your assigned queue. Sales
            agents should use these presets — the API does not auto-scope lists by role.
          </p>
        </CardHeader>
        <CardContent className="min-w-0 space-y-6 overflow-x-auto pt-0">
          <SalesSavedViews
            currentSearch={location.search}
            onLoadView={(search) => navigate({ pathname: routes.leads, search }, { replace: true })}
          />

          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-900">Profile created</h4>
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">From</span>
                <Input
                  id="sales-filter-profile-start"
                  type="datetime-local"
                  value={draft.start}
                  onChange={(event) => patchDraft({ start: event.target.value, page: 0 })}
                  aria-label="Profile created from"
                />
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">To</span>
                <Input
                  id="sales-filter-profile-end"
                  type="datetime-local"
                  value={draft.end}
                  onChange={(event) => patchDraft({ end: event.target.value, page: 0 })}
                  aria-label="Profile created to"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4">
            <h4 className="text-sm font-semibold text-slate-900">Follow-up scheduled</h4>
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">From</span>
                <Input
                  id="sales-filter-followup-start"
                  type="datetime-local"
                  value={draft.followUpStart}
                  onChange={(event) => patchDraft({ followUpStart: event.target.value, page: 0 })}
                  aria-label="Follow-up from"
                />
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">To</span>
                <Input
                  id="sales-filter-followup-end"
                  type="datetime-local"
                  value={draft.followUpEnd}
                  onChange={(event) => patchDraft({ followUpEnd: event.target.value, page: 0 })}
                  aria-label="Follow-up to"
                />
              </label>
            </div>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-4">
            <h4 className="text-sm font-semibold text-slate-900">Profile filters</h4>
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Account status</span>
                <Select
                  id="sales-filter-account-status"
                  value={draft.accountStatus}
                  onChange={(event) => {
                    patchDraft({
                      accountStatus: event.target.value as SalesListUrlState['accountStatus'],
                      page: 0,
                    })
                  }}
                  aria-label="Filter by account status"
                >
                  <option value="ACTIVE">Active (default)</option>
                  <option value="ANY">Any</option>
                  <option value="DELETED">Deleted</option>
                  <option value="BANNED">Banned</option>
                </Select>
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Profile status</span>
                <Select
                  id="sales-filter-profile-status"
                  value={draft.profileStatus}
                  onChange={(event) => {
                    patchDraft({
                      profileStatus: event.target.value as SalesListUrlState['profileStatus'],
                      page: 0,
                    })
                  }}
                  aria-label="Filter by profile moderation status"
                >
                  <option value="APPROVED">Approved (default)</option>
                  <option value="ANY">Any</option>
                  <option value="PENDING">Pending</option>
                  <option value="REJECTED">Rejected</option>
                </Select>
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Gender</span>
                <MultiSelect
                  id="sales-filter-gender"
                  aria-label="Filter by gender"
                  options={SALES_GENDER_OPTIONS.map((label) => ({ value: label, label }))}
                  value={draft.gender}
                  onChange={(gender) => patchDraft({ gender, page: 0 })}
                />
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Born on or before (year)</span>
                <Input
                  id="sales-filter-birth-year"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="e.g. 2000"
                  value={draft.birthYear}
                  onChange={(event) => patchDraft({ birthYear: event.target.value, page: 0 })}
                  aria-label="Filter by maximum birth year"
                />
                {draft.birthYear.trim() !== '' && birthYearForLeadsApi(draft.birthYear) === undefined ? (
                  <span className="mt-1 block text-xs text-amber-800">
                    Enter a whole year between 1900 and 2100 (digits only).
                  </span>
                ) : draft.birthYear.trim() !== '' ? (
                  <span className="mt-1 block text-xs text-slate-500">
                    Profiles born in this year or earlier (DOB ≤ YYYY-12-31).
                  </span>
                ) : null}
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Marital status</span>
                <MultiSelect
                  id="sales-filter-marital-status"
                  aria-label="Filter by marital status"
                  options={SALES_MARITAL_STATUS_OPTIONS.map((status) => ({ value: status, label: status }))}
                  value={draft.maritalStatus}
                  onChange={(maritalStatus) => patchDraft({ maritalStatus, page: 0 })}
                />
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Sect</span>
                <MultiSelect
                  id="sales-filter-sect"
                  aria-label="Filter by sect"
                  options={SALES_SECT_LABELS.map((label) => ({ value: label, label }))}
                  value={draft.sect}
                  onChange={(sect) => patchDraft({ sect, page: 0 })}
                />
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Caste</span>
                <MultiSelect
                  id="sales-filter-caste"
                  aria-label="Filter by caste"
                  searchable
                  options={SALES_CASTE_LABELS.map((label) => ({ value: label, label }))}
                  value={draft.caste}
                  placeholder="Search caste…"
                  onChange={(caste) => patchDraft({ caste, page: 0 })}
                />
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Created for</span>
                <Select
                  id="sales-filter-profile-created-for"
                  value={draft.profileCreatedFor}
                  onChange={(event) => patchDraft({ profileCreatedFor: event.target.value, page: 0 })}
                  aria-label="Filter by profile created for"
                >
                  <option value="">Any</option>
                  {PROFILE_CREATED_FOR_FILTER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Platform</span>
                <Select
                  id="sales-filter-platform"
                  value={draft.platform}
                  onChange={(event) => patchDraft({ platform: event.target.value, page: 0 })}
                  aria-label="Filter by platform"
                >
                  <option value="">Any</option>
                  {PLATFORM_FILTER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Interest received</span>
                <Select
                  id="sales-filter-interest-received"
                  value={draft.interestReceived}
                  onChange={(event) => patchDraft({ interestReceived: event.target.value, page: 0 })}
                  aria-label="Filter by interest received"
                >
                  <option value="">Any</option>
                  {INTEREST_RECEIVED_FILTER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Bio</span>
                <Select
                  id="sales-filter-bio"
                  value={draft.bio}
                  onChange={(event) => patchDraft({ bio: event.target.value, page: 0 })}
                  aria-label="Filter by bio availability"
                >
                  <option value="">Any</option>
                  {BIO_FILTER_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Education</span>
                <MultiSelect
                  id="sales-filter-education"
                  aria-label="Filter by education"
                  options={SALES_EDUCATION_LABELS.map((label) => ({ value: label, label }))}
                  value={draft.education}
                  onChange={(education) => patchDraft({ education, page: 0 })}
                />
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Profession</span>
                <MultiSelect
                  id="sales-filter-profession"
                  aria-label="Filter by profession"
                  searchable
                  options={SALES_PROFESSION_LABELS.map((label) => ({ value: label, label }))}
                  value={draft.profession}
                  onChange={(profession) => patchDraft({ profession, page: 0 })}
                />
              </label>
              <GeoLocationFilters
                idPrefix="sales-filter"
                value={{
                  country: draft.country,
                  countryIso: draft.countryIso,
                  state: draft.state,
                  city: draft.city,
                }}
                onChange={(patch) => patchDraft({ ...patch, page: 0 })}
              />
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Minimum income</span>
                <Select
                  id="sales-filter-min-income"
                  value={draft.minIncomeBandId}
                  onChange={(event) => patchDraft({ minIncomeBandId: event.target.value, page: 0 })}
                  aria-label="Filter by minimum income band"
                >
                  <option value="">Any</option>
                  <optgroup label="India">
                    {INDIA_MIN_INCOME_BANDS.map((band) => (
                      <option key={band.id} value={band.id}>
                        {band.label}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="International">
                    {INTL_MIN_INCOME_BANDS.map((band) => (
                      <option key={band.id} value={band.id}>
                        {band.label}
                      </option>
                    ))}
                  </optgroup>
                </Select>
                <span className="mt-1 block text-xs text-slate-500">
                  Profiles at or above this band; profiles without income are hidden.
                </span>
              </label>
              <label className="block min-w-0 text-sm text-slate-600">
                <span className="mb-1 block font-medium text-slate-800">Verified profile</span>
                <Select
                  id="sales-filter-verified"
                  value={draft.verifiedTri}
                  onChange={(event) => {
                    patchDraft({
                      verifiedTri: event.target.value as SalesListUrlState['verifiedTri'],
                      page: 0,
                    })
                  }}
                  aria-label="Filter by verified profile"
                >
                  <option value="">Any</option>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </Select>
              </label>
            </div>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
            <label className="block min-w-0 text-sm text-slate-600">
              <span className="mb-1 block font-medium text-slate-800">Sales status</span>
              <Select
                id="sales-filter-status"
                value={draft.status}
                onChange={(event) => {
                  patchDraft({
                    status: event.target.value as 'ALL' | AdminSalesStatus,
                    page: 0,
                  })
                }}
                aria-label="Filter by sales status"
              >
                {ADMIN_SALES_STATUS_FILTER_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </Select>
            </label>
            <label className="block min-w-0 text-sm text-slate-600">
              <span className="mb-1 block font-medium text-slate-800">Search</span>
              <Input
                id="sales-filter-search"
                placeholder="User ID, member ID, phone, or name"
                value={draft.query}
                onChange={(event) => patchDraft({ query: event.target.value, page: 0 })}
                aria-label="Search leads"
              />
            </label>
            <label className="block min-w-0 text-sm text-slate-600">
              <span className="mb-1 block font-medium text-slate-800">Sort</span>
              <Select
                id="sales-filter-sort"
                value={draft.sort}
                onChange={(event) => {
                  patchDraft({
                    sort: event.target.value as SalesListUrlState['sort'],
                    page: 0,
                  })
                }}
                aria-label="Sort leads"
              >
                <option value="">Default</option>
                <option value="leadScore">Lead score</option>
              </Select>
            </label>
            <label className="block min-w-0 text-sm text-slate-600">
              <span className="mb-1 block font-medium text-slate-800">Assigned to (employeeId)</span>
              <Input
                id="sales-filter-assigned"
                placeholder="SALES001 or UNASSIGNED"
                value={draft.assignedToAdminId}
                onChange={(event) => patchDraft({ assignedToAdminId: event.target.value, page: 0 })}
                aria-label="Filter by assignee"
              />
            </label>
          </div>

          <ListFiltersApplyBar dirty={isDirty} onApply={applyFilters} />
        </CardContent>
      </Card>

      <QueryFeedback loading={false} error={summaryQuery.error} onRetry={() => void summaryQuery.refetch()} />
      {summaryQuery.isLoading ? (
        <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={`sales-summary-${index + 1}`} className="h-28 w-full" />
          ))}
        </div>
      ) : null}
      {summaryQuery.data?.metrics?.length ? (
        <div className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-700">
            My pipeline <span className="font-normal text-slate-500">(leads assigned to you, follow-ups in IST)</span>
          </h2>
          <div className="grid gap-3 md:grid-cols-3 xl:grid-cols-5">
            {summaryQuery.data.metrics.map((metric) => (
              <Card key={metric.key}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xs uppercase text-slate-500">
                    {salesSummaryMetricLabel(metric.key)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-semibold text-slate-900">{formatCompactNumber(metric.total)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      ) : null}

      <QueryFeedback loading={false} error={leadsQuery.error} onRetry={() => void leadsQuery.refetch()} />
      {leadsQuery.isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={`lead-row-${index + 1}`} className="h-16 w-full" />
          ))}
        </div>
      ) : null}

      {!leadsQuery.isLoading && !leadsQuery.data?.items.length ? (
        <EmptyState title="No leads found." subtitle="Try adjusting filters or switch Pool / My leads." />
      ) : null}

      {leadsQuery.data?.items.length ? (
        <Card>
          <CardContent className="overflow-x-auto p-0">
            <table className="min-w-full border-collapse text-left text-sm">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="px-3 py-2">Lead</th>
                  <th className="px-3 py-2">Phone</th>
                  <th className="px-3 py-2">Created</th>
                  <th className="px-3 py-2">State</th>
                  <th className="px-3 py-2">City</th>
                  <th className="px-3 py-2">Photo</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2">Education</th>
                  <th className="px-3 py-2">Profession</th>
                  <th className="px-3 py-2">Bio</th>
                  <th className="px-3 py-2">Account status</th>
                  <th className="px-3 py-2">Already claimed</th>
                  <th className="px-3 py-2">Score</th>
                  <th className="px-3 py-2">Income</th>
                  <th className="px-3 py-2">Age</th>
                  <th className="px-3 py-2">DOB</th>
                  <th className="px-3 py-2">Marital</th>
                  <th className="px-3 py-2">Outcome</th>
                  <th className="px-3 py-2">Note</th>
                  <th className="px-3 py-2">Follow-up</th>
                  <th className="px-3 py-2">Action</th>
                </tr>
              </thead>
              <tbody>
                {leadsQuery.data.items.map((lead) => (
                  <tr
                    key={lead.userId}
                    className={cn('border-t border-slate-100 align-top', claimedLeadRowClass(lead.alreadyClaimed))}
                  >
                    <td className="px-3 py-2">
                      <LeadUserLabel
                        userId={lead.userId}
                        label={lead.fullName ?? lead.userId}
                        subscribed={lead.subscribed}
                      />
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">{lead.phone ?? '—'}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{formatDateTime(lead.createdAt)}</td>
                    <td className="px-3 py-2">{lead.state ?? '—'}</td>
                    <td className="px-3 py-2">{lead.city ?? '—'}</td>
                    <td className="px-3 py-2">
                      <LeadPhotoThumb
                        url={lead.primaryImageUrl}
                        alt={`${lead.fullName ?? lead.userId} photo`}
                      />
                    </td>
                    <td className="px-3 py-2">{lead.salesStatus}</td>
                    <td className="px-3 py-2">{lead.education ?? '--'}</td>
                    <td className="px-3 py-2">{lead.profession ?? '--'}</td>
                    <td className="max-w-[220px] px-3 py-2">
                      <BioCell bio={lead.bio} />
                    </td>
                    <td className="px-3 py-2">{lead.accountStatus ?? '—'}</td>
                    <td className="px-3 py-2">{lead.alreadyClaimed ? 'Yes' : '--'}</td>
                    <td className="px-3 py-2">{lead.leadScore ?? '--'}</td>
                    <td className="px-3 py-2">{lead.incomeLabel ?? '--'}</td>
                    <td className="px-3 py-2">{lead.age ?? '--'}</td>
                    <td className="px-3 py-2">{formatDate(lead.dateOfBirth)}</td>
                    <td className="px-3 py-2">{lead.maritalStatus ?? '--'}</td>
                    <td className="px-3 py-2">{lead.outcomeReason ?? '--'}</td>
                    <td className="max-w-[200px] px-3 py-2">{lead.note || '--'}</td>
                    <td className="px-3 py-2">{formatDateTime(lead.followUpAt)}</td>
                    <td className="px-3 py-2">
                      <Link
                        className={claimedLeadActionLinkClass}
                        to={routes.leadDetail(lead.userId)}
                        state={{ salesListSearch: location.search }}
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      ) : null}

      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-500">
          <p>
            Page {parsed.page + 1} of {totalPages}
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-50"
            disabled={parsed.page === 0}
            onClick={() => setFilters({ page: Math.max(0, parsed.page - 1) })}
          >
            Previous
          </button>
          <button
            type="button"
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm disabled:opacity-50"
            disabled={parsed.page + 1 >= totalPages}
            onClick={() => setFilters({ page: parsed.page + 1 })}
          >
            Next
          </button>
        </div>
      </div>
    </section>
  )
}

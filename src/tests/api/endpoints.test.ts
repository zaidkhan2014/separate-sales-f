import { describe, expect, it } from 'vitest'
import { adminEndpoints } from '@/api/endpoints'

describe('adminEndpoints', () => {
  it('exposes bank-transfer subscription endpoints', () => {
    expect(adminEndpoints.subscriptions.plans).toBe('/api/admin/subscriptions/plans')
    expect(adminEndpoints.subscriptions.grant('u1')).toBe('/api/admin/subscriptions/u1/grant')
  })

  it('creates sales endpoints', () => {
    expect(adminEndpoints.sales.leads).toBe('/api/admin/sales/leads')
    expect(adminEndpoints.sales.detail('user-1')).toBe('/api/admin/sales/leads/user-1')
    expect(adminEndpoints.sales.updateStatus('user-1')).toBe('/api/admin/sales/leads/user-1/status')
    expect(adminEndpoints.sales.updateNote('user-1')).toBe('/api/admin/sales/leads/user-1/note')
    expect(adminEndpoints.sales.updateFollowUp('user-1')).toBe('/api/admin/sales/leads/user-1/follow-up')
    expect(adminEndpoints.sales.claim('user-1')).toBe('/api/admin/sales/leads/user-1/claim')
    expect(adminEndpoints.sales.release('user-1')).toBe('/api/admin/sales/leads/user-1/release')
    expect(adminEndpoints.sales.assign('user-1')).toBe('/api/admin/sales/leads/user-1/assign')
    expect(adminEndpoints.sales.followUps).toBe('/api/admin/sales/follow-ups')
    expect(adminEndpoints.sales.activities('user-1')).toBe('/api/admin/sales/leads/user-1/activities')
    expect(adminEndpoints.sales.communications('user-1')).toBe('/api/admin/sales/leads/user-1/communications')
    expect(adminEndpoints.sales.agentPerformance).toBe('/api/admin/sales/agents/performance')
    expect(adminEndpoints.sales.savedViews).toBe('/api/admin/sales/saved-views')
    expect(adminEndpoints.sales.savedView('view-1')).toBe('/api/admin/sales/saved-views/view-1')
    expect(adminEndpoints.sales.summary).toBe('/api/admin/sales/summary')
  })

  it('creates deleted sales endpoints', () => {
    expect(adminEndpoints.salesDeleted.leads).toBe('/api/admin/sales/deleted/leads')
    expect(adminEndpoints.salesDeleted.detail('user-1')).toBe('/api/admin/sales/deleted/leads/user-1')
    expect(adminEndpoints.salesDeleted.updateStatus('user-1')).toBe(
      '/api/admin/sales/deleted/leads/user-1/status',
    )
    expect(adminEndpoints.salesDeleted.updateNote('user-1')).toBe('/api/admin/sales/deleted/leads/user-1/note')
    expect(adminEndpoints.salesDeleted.updateFollowUp('user-1')).toBe(
      '/api/admin/sales/deleted/leads/user-1/follow-up',
    )
    expect(adminEndpoints.salesDeleted.claim('user-1')).toBe('/api/admin/sales/deleted/leads/user-1/claim')
    expect(adminEndpoints.salesDeleted.release('user-1')).toBe('/api/admin/sales/deleted/leads/user-1/release')
    expect(adminEndpoints.salesDeleted.assign('user-1')).toBe('/api/admin/sales/deleted/leads/user-1/assign')
    expect(adminEndpoints.salesDeleted.followUps).toBe('/api/admin/sales/deleted/follow-ups')
    expect(adminEndpoints.salesDeleted.activities('user-1')).toBe(
      '/api/admin/sales/deleted/leads/user-1/activities',
    )
    expect(adminEndpoints.salesDeleted.communications('user-1')).toBe(
      '/api/admin/sales/deleted/leads/user-1/communications',
    )
    expect(adminEndpoints.salesDeleted.agentPerformance).toBe('/api/admin/sales/deleted/agents/performance')
    expect(adminEndpoints.salesDeleted.savedViews).toBe('/api/admin/sales/deleted/saved-views')
    expect(adminEndpoints.salesDeleted.savedView('view-1')).toBe('/api/admin/sales/deleted/saved-views/view-1')
    expect(adminEndpoints.salesDeleted.summary).toBe('/api/admin/sales/deleted/summary')
  })

  it('exposes auth login endpoint', () => {
    expect(adminEndpoints.authLogin).toBe('/api/admin/auth/login')
  })

  it('creates geo endpoints', () => {
    expect(adminEndpoints.geo.countries).toBe('/api/geo/countries')
    expect(adminEndpoints.geo.states).toBe('/api/geo/states')
    expect(adminEndpoints.geo.cities).toBe('/api/geo/cities')
  })

  it('creates analytics endpoints', () => {
    expect(adminEndpoints.analytics.demographics).toBe('/api/admin/analytics/demographics')
    expect(adminEndpoints.analytics.genderMonitoring).toBe('/api/admin/analytics/gender-monitoring')
    expect(adminEndpoints.analytics.geoByGender).toBe('/api/admin/analytics/geo-by-gender')
    expect(adminEndpoints.analytics.onboardingDropoffWithMedia).toBe(
      '/api/admin/analytics/onboarding-dropoff-with-media',
    )
  })

  it('creates users endpoints', () => {
    expect(adminEndpoints.users.search).toBe('/api/admin/users/search')
    expect(adminEndpoints.users.detail('user-1')).toBe('/api/admin/users/user-1')
    expect(adminEndpoints.users.newlyJoined).toBe('/api/admin/users/newly-joined')
    expect(adminEndpoints.users.profileRejected).toBe('/api/admin/users/profile-rejected')
    expect(adminEndpoints.users.bioRejected).toBe('/api/admin/users/bio-rejected')
    expect(adminEndpoints.users.deleted).toBe('/api/admin/users/deleted')
    expect(adminEndpoints.users.reviewQueue).toBe('/api/admin/users/review-queue')
    expect(adminEndpoints.users.forceApproveReview('user-1')).toBe(
      '/api/admin/users/user-1/force-approve-review',
    )
  })

  it('creates matched sales endpoints', () => {
    expect(adminEndpoints.salesMatched.leads).toBe('/api/admin/sales/matched/leads')
  })

  it('creates vip endpoints', () => {
    expect(adminEndpoints.vip.leads).toBe('/api/admin/vip/leads')
    expect(adminEndpoints.vip.detail('user-1')).toBe('/api/admin/vip/leads/user-1')
    expect(adminEndpoints.vip.followUps).toBe('/api/admin/vip/follow-ups')
  })
})

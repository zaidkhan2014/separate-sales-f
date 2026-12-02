import { describe, expect, it } from 'vitest'
import {
  defaultDeletedAccountsListUrlState,
  deletedAccountsListStateToApiFilters,
  deletionRangePreset,
  parseDeletedAccountsListSearchParams,
  toDeletedAccountsListSearchParams,
} from '@/pages/deleted-accounts/deletedAccountsListSearchParams'

function roundTrip(initial: ReturnType<typeof defaultDeletedAccountsListUrlState>) {
  return parseDeletedAccountsListSearchParams(toDeletedAccountsListSearchParams(initial))
}

describe('deletedAccountsListSearchParams', () => {
  it('round-trips defaults via empty URLSearchParams', () => {
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams())).toEqual(
      defaultDeletedAccountsListUrlState(),
    )
  })

  it('round-trips filters without accountStatus', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      status: 'INTERESTED' as const,
      gender: ['Female'],
      birthYear: '2000',
      minIncomeBandId: 'INC_IN_30_40',
      pool: 'true' as const,
      page: 1,
    }
    expect(roundTrip(state)).toEqual(state)
    expect(toDeletedAccountsListSearchParams(state).get('accountStatus')).toBeNull()
  })

  it('parses invalid minIncomeBandId in URL as empty', () => {
    const parsed = parseDeletedAccountsListSearchParams(
      new URLSearchParams('minIncomeBandId=INVALID_BAND'),
    )
    expect(parsed.minIncomeBandId).toBe('')
  })

  it('maps valid minIncomeBandId to API filters', () => {
    const parsed = { ...defaultDeletedAccountsListUrlState(), minIncomeBandId: 'INC_IN_30_40' }
    expect(deletedAccountsListStateToApiFilters(parsed, 20).minIncomeBandId).toBe('INC_IN_30_40')
  })

  it('omits invalid minIncomeBandId from API filters', () => {
    const parsed = { ...defaultDeletedAccountsListUrlState(), minIncomeBandId: 'INVALID_BAND' }
    expect(deletedAccountsListStateToApiFilters(parsed, 20).minIncomeBandId).toBeUndefined()
  })

  it('maps to API filters without accountStatus', () => {
    const api = deletedAccountsListStateToApiFilters(
      {
        ...defaultDeletedAccountsListUrlState(),
        gender: ['Male'],
        status: 'CALL_REMAINING',
      },
      20,
    )
    expect(api).not.toHaveProperty('accountStatus')
    expect(api.gender).toEqual(['Male'])
    expect(api.status).toBe('CALL_REMAINING')
  })

  it('round-trips multi-value state/city in URL', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      state: ['Uttar Pradesh', 'Maharashtra'],
      city: ['Lucknow', 'Mumbai'],
    }
    const params = toDeletedAccountsListSearchParams(state)
    expect(params.getAll('state')).toEqual(['Uttar Pradesh', 'Maharashtra'])
    expect(params.getAll('city')).toEqual(['Lucknow', 'Mumbai'])
    expect(roundTrip(state)).toEqual(state)
  })

  it('trims blank state/city entries when parsing URL', () => {
    const parsed = parseDeletedAccountsListSearchParams(
      new URLSearchParams('state=Uttar%20Pradesh&state=%20&city=Lucknow&city='),
    )
    expect(parsed.state).toEqual(['Uttar Pradesh'])
    expect(parsed.city).toEqual(['Lucknow'])
  })

  it('round-trips country + countryIso and maps country to API', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      country: 'India',
      countryIso: 'IN',
      state: ['Uttar Pradesh'],
      city: ['Lucknow'],
      maritalStatus: ['Widowed'],
    }
    expect(roundTrip(state)).toEqual(state)
    const api = deletedAccountsListStateToApiFilters(state, 20)
    expect(api.country).toBe('India')
    expect(api).not.toHaveProperty('countryIso')
  })

  it('round-trips profileCreatedFor and maps to API; omits Any', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      profileCreatedFor: 'SELF',
    }
    expect(roundTrip(state)).toEqual(state)
    expect(deletedAccountsListStateToApiFilters(state, 20).profileCreatedFor).toBe('SELF')
    expect(
      deletedAccountsListStateToApiFilters(defaultDeletedAccountsListUrlState(), 20).profileCreatedFor,
    ).toBeUndefined()
  })

  it('rejects unknown profileCreatedFor values', () => {
    expect(
      parseDeletedAccountsListSearchParams(new URLSearchParams('profileCreatedFor=Self')).profileCreatedFor,
    ).toBe('')
  })

  it('deletionRangePreset returns datetime-local start/end', () => {
    const range = deletionRangePreset(7)
    expect(range.start).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
    expect(range.end).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
  })

  it('round-trips bio and maps to API; omits Any', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      bio: 'AVAILABLE',
    }
    expect(roundTrip(state)).toEqual(state)
    expect(deletedAccountsListStateToApiFilters(state, 20).bio).toBe('AVAILABLE')
    expect(deletedAccountsListStateToApiFilters(defaultDeletedAccountsListUrlState(), 20).bio).toBeUndefined()
  })

  it('rejects unknown bio values', () => {
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('bio=available')).bio).toBe('')
  })

  it('round-trips sect and caste labels and maps to API; omits Any', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      sect: ['Sunni (Hanafi)'],
      caste: ['Ansari'],
    }
    expect(roundTrip(state)).toEqual(state)
    expect(deletedAccountsListStateToApiFilters(state, 20)).toMatchObject({
      sect: ['Sunni (Hanafi)'],
      caste: ['Ansari'],
    })
    expect(deletedAccountsListStateToApiFilters(defaultDeletedAccountsListUrlState(), 20).sect).toBeUndefined()
    expect(deletedAccountsListStateToApiFilters(defaultDeletedAccountsListUrlState(), 20).caste).toBeUndefined()
  })

  it('rejects unknown sect/caste values', () => {
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('sect=Nope')).sect).toEqual([])
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('caste=slug-id')).caste).toEqual([])
  })

  it('round-trips platform and maps to API; omits Any', () => {
    const state = {
      ...defaultDeletedAccountsListUrlState(),
      platform: 'IOS',
    }
    expect(roundTrip(state)).toEqual(state)
    expect(deletedAccountsListStateToApiFilters(state, 20).platform).toBe('IOS')
    expect(deletedAccountsListStateToApiFilters({ ...defaultDeletedAccountsListUrlState(), platform: '' }, 20).platform).toBeUndefined()
  })

  it('accepts known platform values and rejects unknown', () => {
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('platform=ANDROID')).platform).toBe('ANDROID')
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('platform=IOS')).platform).toBe('IOS')
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('platform=ios')).platform).toBe('')
    expect(parseDeletedAccountsListSearchParams(new URLSearchParams('platform=WINDOWS')).platform).toBe('')
  })
})
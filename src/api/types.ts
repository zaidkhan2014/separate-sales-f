/** ISO-8601 instant from server JSON */
export type IsoInstant = string

export interface ErrorResponse {
  timestamp: IsoInstant
  status: number
  error: string
  message: string
}

export interface GeoCountry {
  iso2: string
  name: string
}

export interface GeoState {
  code: string
  name: string
  countryIso: string
}

export interface GeoCity {
  geonameId: string
  name: string
  stateCode: string
}
export interface AdminTokenResponse {
  accessToken: string
  expiresAt: IsoInstant
  scope: string
  roles: string[]
  sessionId: string
}

export interface AdminMetricPoint {
  bucket: string
  value: number
}

export interface AdminBreakdownItem {
  key: string
  value: number
}

export interface AdminMetricCard {
  key: string
  total: number
  series: AdminMetricPoint[]
  breakdown: AdminBreakdownItem[]
}

export type Granularity = 'DAILY' | 'WEEKLY' | 'MONTHLY'
export type GranularityInput = 'daily' | 'weekly' | 'monthly'

export interface AdminMetricsResponse {
  start: IsoInstant
  end: IsoInstant
  granularity: Granularity
  metrics: AdminMetricCard[]
}

export interface GenderSnapshot {
  total: number
  male: number
  female: number
  unknown: number
  femalePercent: number
  malePercent: number
  maleToFemaleRatio: string
}

export interface GenderTrendPoint {
  bucket: string
  male: number
  female: number
  unknown: number
  total: number
  femalePercent: number
}

export interface GenderCohortStats {
  snapshot: GenderSnapshot
  cumulativeTrend: GenderTrendPoint[]
  inflowTrend: GenderTrendPoint[]
  byProfileStatus: Record<string, GenderSnapshot>
}

export interface CityGenderStats {
  city: string
  total: number
  male: number
  female: number
  unknown: number
  femalePercent: number
}

export interface CityDistributionStats {
  total: number
  cities: CityGenderStats[]
}

export interface AdminGenderMonitoringResponse {
  start: IsoInstant
  end: IsoInstant
  granularity: Granularity
  approved: GenderCohortStats
  onboardingComplete: GenderCohortStats
  cityDistribution: CityDistributionStats
}

export interface GeoNameCount {
  name: string
  count: number
}

export interface GeoGenderBreakdown {
  male: GeoNameCount[]
  female: GeoNameCount[]
}

export interface AdminGeoByGenderResponse {
  maleTotal: number
  femaleTotal: number
  cities: GeoGenderBreakdown
  states: GeoGenderBreakdown
  /** Echo of the requested onboarding-completed range; absent/null means all-time. */
  start?: string | null
  end?: string | null
}

export type ProfileStatus = 'APPROVED' | 'PENDING' | 'REJECTED'
export type BioModerationStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
export type AccountStatus = 'ACTIVE' | 'DELETED' | 'BANNED'

export interface AdminUserSummary {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  city: string | null
  state: string | null
  country: string | null
  subscribed: boolean
  profileStatus: string | null
  accountStatus: string | null
  createdAt: IsoInstant | null
  lastLoginAt: IsoInstant | null
  lastActivityAt: IsoInstant | null
}

export interface AdminUserSearchResponse {
  items: AdminUserSummary[]
  page: number
  size: number
  total: number
}

export interface AdminUserDetailResponse {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  city: string | null
  state: string | null
  country: string | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  otpVerified: boolean
  profileRegistered: boolean
  signupAt: IsoInstant | null
  otpVerifiedAt: IsoInstant | null
  onboardingCompletedAt: IsoInstant | null
  profileCompletedAt: IsoInstant | null
  lastLoginAt: IsoInstant | null
  lastActivityAt: IsoInstant | null
  reportsAgainstUser: number
  blocksByUser: number
  blocksAgainstUser: number
  activeMatches: number
  initiatedChats: number
  interactionsSent: number
  profile: UserProfile
}

export interface UserSearchFilters {
  query?: string
  profileStatus?: ProfileStatus
  bioModerationStatus?: BioModerationStatus
  accountStatus?: AccountStatus
  gender?: string
  createdStart?: IsoInstant
  createdEnd?: IsoInstant
  page?: number
  size?: number
}

/** Query filter for basicDetails.profileCreatedFor buckets (omit = Any). */
export type ProfileCreatedForFilter = 'SELF' | 'NON_SELF'

export type ProfileReviewCode =
  | 'SELFIE_REQUIRED'
  | 'SELFIE_FACE_MISMATCH'
  | 'GENDER_MISMATCH'
  | 'NSFW_BANNED'
  | 'GENDER_CHANGED_PENDING_REVIEW'

export type ProfileStatusQueue = 'REJECTED' | 'PENDING'

export interface AdminReviewQueueItem {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  profileCreatedFor: string | null
  city: string | null
  state: string | null
  country: string | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  verifiedProfile: boolean
  createdAt: IsoInstant | null
  onboardingCompletedAt: IsoInstant | null
  reviewStatus: string | null
  reviewCode: string | null
  reviewMessage: string | null
  faceSimilarity: number | null
  liveSelfiePublicId: string | null
  liveSelfieUrl: string | null
  reviewedPrimaryPublicId: string | null
  reviewedPrimaryUrl: string | null
  reviewSubmittedAt: IsoInstant | null
  reviewReviewedAt: IsoInstant | null
  canForceApprove: boolean
  profile: UserProfile
}

export interface AdminReviewQueueResponse {
  items: AdminReviewQueueItem[]
  page: number
  size: number
  total: number
}

export interface AdminForceApproveReviewResponse {
  userId: string | null
  memberId: string | null
  previousProfileStatus: string | null
  previousReviewCode: string | null
  previousReviewStatus: string | null
  profileStatus: string | null
  reviewStatus: string | null
  verifiedProfile: boolean
  success: boolean
  message: string | null
}

export interface ReviewQueueFilters {
  gender?: string
  profileStatus?: ProfileStatusQueue
  reviewCode?: ProfileReviewCode
  profileCreatedFor?: ProfileCreatedForFilter
  start?: IsoInstant
  end?: IsoInstant
  page?: number
  size?: number
}

/** Query filter for profile bio presence (omit = Any). */
export type BioFilter = 'AVAILABLE' | 'NOT_AVAILABLE'
export type PlatformFilter = 'IOS' | 'ANDROID'
export type InterestReceivedFilter = 'RECEIVED' | 'NONE'
export type ContactPrivacy = 'PREMIUM' | 'PREFERENCE'
export type MediaModerationState = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED'
export type GalleryVisibility = 'OPEN' | 'BLUR_ALL' | 'SHOW_TO_LIKED'

export interface BasicDetails {
  profileCreatedFor?: string | null
  fullName?: string | null
  gender?: string | null
  dateOfBirth?: string | null
  maritalStatus?: string | null
  height?: number | null
  city?: string | null
  state?: string | null
  country?: string | null
  ethnicity?: string | null
}

export interface Location {
  latitude: number
  longitude: number
  updatedAt?: IsoInstant | null
}

export interface CareerEducation {
  education?: string | null
  profession?: string | null
  industry?: string | null
  incomeBandId?: string | null
  incomeLabel?: string | null
  incomePerYearUsd?: number | null
  incomeCurrency?: string | null
  savingAssetsBandId?: string | null
  savingAssetsLabel?: string | null
  savingAssetsCurrency?: string | null
  savingAssetsUsd?: number | null
}

export interface FaithPractice {
  sect?: string | null
  caste?: string | null
  islamicDress?: string | null
  religiousPractice?: string | null
  bornMuslim?: string | null
  faithPoints?: string[] | null
}

export interface Personality {
  personalityPoints?: string[] | null
}

export interface Health {
  smoke?: string | null
  alcohol?: string | null
  emotionalWellBeing?: string | null
  therapyStatus?: string | null
  physicalHealth?: string | null
  marryingWithHealthChallenges?: string | null
  halalFood?: string | null
}

export interface Family {
  familyType?: string | null
  familyStatus?: string | null
  fatherOccupation?: string | null
  motherOccupation?: string | null
  brothers?: string | null
  sisters?: string | null
}

export interface Media {
  publicId?: string | null
  url?: string | null
  type?: string | null
  orderIndex?: number
  createdAt?: IsoInstant | null
  accessMode?: string | null
  format?: string | null
  moderationState?: MediaModerationState | null
  moderationReasons?: string[] | null
  moderationQueuedAt?: IsoInstant | null
  moderationAttemptCount?: number
  lastModerationError?: string | null
  decidedAt?: IsoInstant | null
}

export interface MediaGallery {
  items?: Media[] | null
  visibility?: GalleryVisibility | null
}

export interface Age {
  minAge?: number | null
  maxAge?: number | null
}

export interface Height {
  minHeight?: number | null
  maxHeight?: number | null
}

export interface FilterField<T> {
  values?: T | null
  isStrict?: boolean
}

export interface PartnerPreferences {
  age?: Age | null
  country?: string[] | null
  sect?: string[] | null
  height?: FilterField<Height> | null
  maritalStatus?: FilterField<string[]> | null
  state?: FilterField<string[]> | null
  city?: FilterField<string[]> | null
  caste?: FilterField<string[]> | null
  ethnicity?: FilterField<string[]> | null
  education?: FilterField<string[]> | null
  profession?: FilterField<string[]> | null
  savingAssets?: FilterField<string | null> | null
  income?: FilterField<string | null> | null
  religiousPractice?: FilterField<string[]> | null
  bornMuslim?: FilterField<string | null> | null
  smoke?: FilterField<string | null> | null
  alcohol?: FilterField<string | null> | null
  islamicDress?: FilterField<string[]> | null
}

export interface UserProfile {
  id?: string | null
  userId?: string | null
  phone?: string | null
  memberId?: string | null
  onboardingComplete?: boolean
  onboardingCompletedAt?: IsoInstant | null
  profileComplete?: boolean
  profileCompletedAt?: IsoInstant | null
  firstProfileCompletedAt?: IsoInstant | null
  profileCreationPercentage?: number
  basicDetails?: BasicDetails | null
  careerEducation?: CareerEducation | null
  faithPractice?: FaithPractice | null
  personality?: Personality | null
  health?: Health | null
  family?: Family | null
  mediaGallery?: MediaGallery | null
  partnerPreferences?: PartnerPreferences | null
  bio?: string | null
  bioModerationStatus?: BioModerationStatus | null
  bioModerationReasons?: string[] | null
  bioModeratedAt?: IsoInstant | null
  subscribed?: boolean
  lastSeen?: IsoInstant | null
  verifiedProfile?: boolean
  createdAt?: IsoInstant | null
  location?: Location | null
  approvedPhotoCount?: number
  profileStatus?: ProfileStatus | null
  photoFirstApprovedAt?: IsoInstant | null
  contactPrivacy?: ContactPrivacy | null
  accountStatus?: AccountStatus | null
  deletedAt?: IsoInstant | null
  purgeAt?: IsoInstant | null
}
// --- Sales ---

export type AdminSalesStatus =
  | 'CALL_REMAINING'
  | 'IN_PROCESS'
  | 'ALREADY_CALLED'
  | 'CALL_NOT_PICKED'
  | 'CALL_BACK_LATER'
  | 'INTERESTED'
  | 'NOT_INTERESTED'
  | 'CONVERTED'

export type AdminSalesOutcomeReason =
  | 'PRICE_ISSUE'
  | 'NOT_LOOKING_NOW'
  | 'WRONG_NUMBER'
  | 'NO_RESPONSE'
  | 'ALREADY_MARRIED'
  | 'COMPETITOR'
  | 'LANGUAGE_BARRIER'
  | 'OTHER'

export interface AdminSalesNoteEntry {
  text: string
  adminUserId: string | null
  createdAt: IsoInstant
}

export interface AdminSalesLeadSummary {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  /** Profile basicDetails.dateOfBirth (yyyy-MM-dd) */
  dateOfBirth?: string | null
  /** Whole years from dateOfBirth in UTC; null if missing/invalid */
  age?: number | null
  maritalStatus?: string | null
  profileCreatedFor: string | null
  /** true when profile bio is non-blank after trim */
  hasBio: boolean
  bio: string | null
  education: string | null
  profession: string | null
  /** Cloudinary secure URL of primary gallery image */
  primaryImageUrl: string | null
  city: string | null
  state: string | null
  country: string | null
  createdAt: IsoInstant | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  salesStatus: string
  note: string | null
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  leadScore: number
  incomeLabel?: string | null
  incomePerYearUsd?: number | null
  updatedAt: IsoInstant | null
}

export interface AdminSalesLeadSearchResponse {
  items: AdminSalesLeadSummary[]
  page: number
  size: number
  total: number
}

export interface AdminSalesLeadDetailResponse {
  profile: UserProfile
  otpVerified: boolean
  profileRegistered: boolean
  signupAt: IsoInstant | null
  otpVerifiedAt: IsoInstant | null
  lastLoginAt: IsoInstant | null
  lastActivityAt: IsoInstant | null
  reportsAgainstUser: number
  blocksByUser: number
  blocksAgainstUser: number
  activeMatches: number
  initiatedChats: number
  interactionsSent: number
  salesStatus: string
  note: string | null
  notes: AdminSalesNoteEntry[]
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  leadScore: number
  salesCreatedAt: IsoInstant | null
  salesUpdatedAt: IsoInstant | null
}

export type AdminSalesViewScope = 'LIVE' | 'DELETED' | 'ACTIVE'

/** Live sales summary plus last-activity fields from user_daily_activity. */
export interface AdminActiveSalesLeadSummary extends AdminSalesLeadSummary {
  lastActiveAt: IsoInstant | null
  lastActivityDayUtc: IsoInstant | null
}

export interface AdminActiveSalesLeadSearchResponse {
  items: AdminActiveSalesLeadSummary[]
  page: number
  size: number
  total: number
}

export interface AdminDeletedSalesLeadSummary {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  /** Profile basicDetails.dateOfBirth (yyyy-MM-dd) */
  dateOfBirth?: string | null
  /** Whole years from dateOfBirth in UTC; null if missing/invalid */
  age?: number | null
  maritalStatus?: string | null
  profileCreatedFor: string | null
  /** true when profile bio is non-blank after trim */
  hasBio: boolean
  bio: string | null
  education: string | null
  profession: string | null
  /** Cloudinary secure URL of primary gallery image */
  primaryImageUrl: string | null
  city: string | null
  state: string | null
  country: string | null
  createdAt: IsoInstant | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  salesStatus: string
  note: string | null
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  leadScore: number
  incomeLabel?: string | null
  incomePerYearUsd?: number | null
  updatedAt: IsoInstant | null
  softDeletedAt?: IsoInstant | null
  purgedAt?: IsoInstant | null
  deletionAt?: IsoInstant | null
}

export interface AdminDeletedSalesLeadSearchResponse {
  items: AdminDeletedSalesLeadSummary[]
  page: number
  size: number
  total: number
}

export interface AdminDeletedSalesLeadDetailResponse extends AdminSalesLeadDetailResponse {
  softDeletedAt?: IsoInstant | null
  purgedAt?: IsoInstant | null
  deletionAt?: IsoInstant | null
  authCreatedAt?: IsoInstant | null
}

export interface UpdateSalesStatusRequest {
  status: AdminSalesStatus
  lastCalledAt?: IsoInstant | null
  outcomeReason?: AdminSalesOutcomeReason | null
}

export interface UpdateSalesNoteRequest {
  note: string
  adminUserId: string | null
}

export interface UpdateSalesFollowUpRequest {
  followUpAt?: IsoInstant | null
}

export interface AssignSalesLeadRequest {
  assignedToAdminId?: string | null
}

export type AdminSalesActivityType =
  | 'CLAIMED'
  | 'RELEASED'
  | 'STATUS_CHANGED'
  | 'NOTE_ADDED'
  | 'FOLLOW_UP_SET'
  | 'WHATSAPP_SENT'
  | 'CONVERTED'
  | 'ASSIGNED'

export interface AdminSalesActivityEntry {
  id: string
  userId: string
  type: AdminSalesActivityType
  message: string
  metadata: Record<string, unknown>
  actorEmployeeId: string | null
  createdAt: IsoInstant
}

export interface AdminSalesActivitySearchResponse {
  items: AdminSalesActivityEntry[]
  page: number
  size: number
  total: number
}

export interface CreateAdminSalesCommunicationRequest {
  channel: string
  templateName?: string | null
  note?: string | null
}

/**
 * Per-employee CRM metrics. Activity counts (claimed, calls, notes…) and convertedCount cover the requested
 * [start, end) window; pipeline and follow-up counts are the employee's current snapshot (IST day buckets).
 */
export interface AdminSalesAgentPerformance {
  employeeId: string
  name: string | null
  role: string | null
  staffStatus: string | null
  claimedCount: number
  callsCount: number
  interestedCount: number
  convertedCount: number
  overdueFollowUps: number
  avgMinutesToFirstCall: number | null
  assignedLeads: number
  livePipelineCount: number
  /** convertedCount among currently assigned leads / assignedLeads × 100; null when nothing assigned */
  conversionRate: number | null
  statusCounts: Partial<Record<AdminSalesStatus, number>>
  dueTodayFollowUps: number
  upcomingFollowUps: number
  notesAdded: number
  statusChanges: number
  followUpsSet: number
  communicationsLogged: number
  releasedCount: number
  lastActivityAt: IsoInstant | null
}

export interface AdminSalesAgentPerformanceResponse {
  start: IsoInstant | null
  end: IsoInstant | null
  /** Follow-up buckets are computed in this zone (Asia/Kolkata) */
  timezone: string
  items: AdminSalesAgentPerformance[]
}

/** `self` = current employee, `all` = every employee (managers), `employee` = one employeeId (managers). */
export type SalesMetricsScope = 'self' | 'all' | 'employee'

export interface SalesSummaryFilters {
  start?: IsoInstant
  end?: IsoInstant
  scope?: SalesMetricsScope
  employeeId?: string
}

export interface AdminSalesSavedViewSummary {
  id: string
  ownerEmployeeId: string
  name: string
  filtersJson: string
  scope?: AdminSalesViewScope
  createdAt: IsoInstant
  updatedAt: IsoInstant
}

export interface AdminSalesSavedViewSearchResponse {
  items: AdminSalesSavedViewSummary[]
  page: number
  size: number
  total: number
}

export interface CreateAdminSalesSavedViewRequest {
  name: string
  filtersJson: string
}

export interface UpdateAdminSalesSavedViewRequest {
  name?: string
  filtersJson?: string
}

export type AdminStaffRole = 'SUPER_ADMIN' | 'SALES_MANAGER' | 'SALES_AGENT' | 'SUPPORT'

export type AdminStaffStatus = 'ACTIVE' | 'DISABLED'

export interface AdminStaffSummary {
  id: string
  employeeId: string
  name: string
  email: string
  phone: string | null
  role: AdminStaffRole
  status: AdminStaffStatus
  createdAt: IsoInstant | null
  updatedAt: IsoInstant | null
  lastLoginAt: IsoInstant | null
}

export interface AdminStaffLoginResponse {
  accessToken: string
  expiresAt: IsoInstant
  scope: string
  roles: string[]
  sessionId: string
  staff: AdminStaffSummary
}

export interface AdminStaffLoginRequest {
  email: string
  password: string
}

// --- Filters ---

export interface AnalyticsFilters {
  start?: IsoInstant
  end?: IsoInstant
  granularity?: GranularityInput
}

export interface GenderMonitoringFilters extends AnalyticsFilters {
  cityLimit?: number
}

export type DropoffGender = 'Male' | 'Female' | 'Unknown'
export type DropoffGenderSource = 'CACHED' | 'CLAIMED' | 'REKOGNITION' | 'UNKNOWN'
export type DropoffGenderFilter = 'ALL' | DropoffGender

export interface AdminOnboardingDropoffUserRow {
  userId: string
  memberId: string | null
  phone: string | null
  createdAt: IsoInstant | null
  mediaCount: number
  gender: DropoffGender
  genderSource: DropoffGenderSource
  genderCheckConfidence: number | null
  primaryPublicId: string | null
}

export interface AdminOnboardingDropoffWithMediaResponse {
  day: string
  dayStart: IsoInstant
  dayEnd: IsoInstant
  maleCount: number
  femaleCount: number
  unknownCount: number
  totalCount: number
  genderFilter: DropoffGenderFilter
  items: AdminOnboardingDropoffUserRow[]
  page: number
  size: number
  total: number
}

export interface OnboardingDropoffFilters {
  day: string
  gender?: DropoffGenderFilter
  page?: number
  size?: number
}

export interface SalesLeadsFilters {
  start?: IsoInstant
  end?: IsoInstant
  status?: AdminSalesStatus | 'ALL'
  followUpStart?: IsoInstant
  followUpEnd?: IsoInstant
  query?: string
  /** Same semantics as GET /users/search on user_profiles */
  profileStatus?: ProfileStatus
  accountStatus?: AccountStatus
  /** Multi-select exact match on basicDetails.gender */
  gender?: string[]
  /** Calendar year 1900–2100; matches dateOfBirth ISO yyyy-MM-dd by year prefix */
  birthYear?: number
  /** Multi-select exact match on basicDetails.maritalStatus */
  maritalStatus?: string[]
  /** Multi-select exact match on faithPractice.sect (label) */
  sect?: string[]
  /** Multi-select exact match on faithPractice.caste (label) */
  caste?: string[]
  /** SELF | NON_SELF — omit for Any */
  profileCreatedFor?: ProfileCreatedForFilter
  /** AVAILABLE | NOT_AVAILABLE — omit for Any */
  bio?: BioFilter
  /** IOS | ANDROID — omit for Any */
  platform?: PlatformFilter
  /** RECEIVED | NONE — omit for Any (Sales leads only) */
  interestReceived?: InterestReceivedFilter
  /** Exact labels; send as repeated query params */
  education?: string[]
  /** Exact labels; send as repeated query params */
  profession?: string[]
  country?: string
  state?: string[]
  city?: string[]
  /** Hardcoded band id e.g. INC_IN_30_40 — see salesIncomeBands.ts */
  minIncomeBandId?: string
  pool?: boolean
  /** Staff employeeId, or literal UNASSIGNED */
  assignedToAdminId?: string
  assignedToMe?: boolean
  sort?: 'leadScore'
  verifiedProfile?: boolean
  page?: number
  size?: number
}

/** Same as SalesLeadsFilters but no accountStatus (archives only). start/end = deletionAt. */
export type DeletedSalesLeadsFilters = Omit<SalesLeadsFilters, 'accountStatus'>

/** Same filter shape as live sales; start/end filter activityDayUtc. */
export type ActiveSalesLeadsFilters = SalesLeadsFilters

/** Date window + pagination for matched-day users sales list. */
export interface MatchedSalesLeadsFilters {
  start?: IsoInstant
  end?: IsoInstant
  page?: number
  size?: number
}

export interface SalesFollowUpsFilters {
  bucket?: 'due_today' | 'overdue' | 'upcoming'
  assignedToMe?: boolean
  page?: number
  size?: number
}

export interface SalesAgentPerformanceFilters {
  start?: IsoInstant
  end?: IsoInstant
  scope?: SalesMetricsScope
  employeeId?: string
}

export interface SalesActivitiesFilters {
  type?: AdminSalesActivityType
  page?: number
  size?: number
}

export interface AdminVipLeadSummary {
  userId: string
  memberId: string | null
  phone: string | null
  fullName: string | null
  gender: string | null
  /** true when profile bio is non-blank after trim */
  hasBio: boolean
  bio: string | null
  /** Cloudinary secure URL of primary gallery image */
  primaryImageUrl: string | null
  city: string | null
  state: string | null
  country: string | null
  profileCreatedAt: IsoInstant | null
  profileStatus: string | null
  accountStatus: string | null
  subscribed: boolean
  status: string
  note: string | null
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  requestedAt: IsoInstant | null
  lastRequestedAt: IsoInstant | null
  requestCount: number
  vipPlanId: string | null
  vipTitle: string | null
  originalPriceInr: number | null
  discountedPriceInr: number | null
  currency: string | null
  updatedAt: IsoInstant | null
  dateOfBirth?: string | null
  age?: number | null
  maritalStatus?: string | null
  height?: number | null
  profession?: string | null
  education?: string | null
  industry?: string | null
  incomeLabel?: string | null
  incomePerYearUsd?: number | null
  verifiedProfile?: boolean
  approvedPhotoCount?: number | null
}

export interface AdminVipLeadSearchResponse {
  items: AdminVipLeadSummary[]
  page: number
  size: number
  total: number
}

export interface AdminVipLeadDetailResponse {
  profile: UserProfile
  status: string
  note: string | null
  notes: AdminSalesNoteEntry[]
  followUpAt: IsoInstant | null
  lastCalledAt: IsoInstant | null
  assignedToAdminId: string | null
  claimedAt: IsoInstant | null
  alreadyClaimed: boolean
  outcomeReason: AdminSalesOutcomeReason | null
  convertedAt: IsoInstant | null
  requestedAt: IsoInstant | null
  lastRequestedAt: IsoInstant | null
  requestCount: number
  vipPlanId: string | null
  vipTitle: string | null
  originalPriceInr: number | null
  discountedPriceInr: number | null
  currency: string | null
  ctaLabel: string | null
  createdAt: IsoInstant | null
  updatedAt: IsoInstant | null
}

export type VipLeadSort = 'newest' | 'oldest' | 'follow_up' | 'updated'

export interface VipLeadsFilters {
  start?: IsoInstant
  end?: IsoInstant
  status?: AdminSalesStatus
  followUpStart?: IsoInstant
  followUpEnd?: IsoInstant
  query?: string
  /** Multi-select exact match on faithPractice.sect (label) */
  sect?: string[]
  /** Multi-select exact match on faithPractice.caste (label) */
  caste?: string[]
  assignedToAdminId?: string
  assignedToMe?: boolean
  pool?: boolean
  sort?: VipLeadSort
  page?: number
  size?: number
}

export interface VipFollowUpsFilters {
  bucket?: 'due_today' | 'overdue' | 'upcoming'
  assignedToMe?: boolean
  page?: number
  size?: number
}

/** Paywall v2 plan as returned by `GET /api/admin/subscriptions/plans`. */
export interface AdminSubscriptionPlan {
  id: string
  tierCode: string | null
  name: string
  billingPeriod: 'WEEKLY' | 'MONTHLY' | string
  billingPeriodCount: number
  displayOrder: number
  tierRank: number
}

export interface AdminSubscriptionPlanPeriod {
  period: 'WEEKLY' | 'MONTHLY' | string
  plans: AdminSubscriptionPlan[]
}

export interface AdminSubscriptionPlansResponse {
  periods: AdminSubscriptionPlanPeriod[]
}

export interface AdminGrantSubscriptionRequest {
  planId: string
  /** Optional override; omit to end after one billing period. */
  endAt?: string
  reference?: string
  note?: string
}

export interface AdminSubscriptionGrantResponse {
  userId: string
  subscriptionId: string
  planId: string
  planName: string
  store: string
  status: string
  startAt: string
  endAt: string
  verifiedContactsRemaining: number
  lifeTogetherAnalysisRemaining: number
  subscribed: boolean
}

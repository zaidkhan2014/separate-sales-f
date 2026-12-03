import type { UseQueryResult } from '@tanstack/react-query'
import type { AdminGeoByGenderResponse } from '@/api/types'
import { QueryFeedback } from '@/components/common/QueryFeedback'
import { GeoByGenderKpiCards } from '@/components/geoByGender/GeoByGenderKpiCards'
import { GeoNameCountBarChart } from '@/components/geoByGender/GeoNameCountBarChart'
import { GENDER_CHART_COLORS } from '@/components/genderMonitoring/genderChartColors'
import { Skeleton } from '@/components/ui/skeleton'

const SUBTITLE_PREFIX = 'Approved + onboarded (includes deleted accounts)'

function formatDay(iso: string) {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleDateString('en-IN', { dateStyle: 'medium' })
}

function buildGeoSubtitle(start?: string | null, end?: string | null) {
  if (!start && !end) {
    return `${SUBTITLE_PREFIX} · all-time`
  }
  return `${SUBTITLE_PREFIX} · ${start ? formatDay(start) : 'beginning'} to ${end ? formatDay(end) : 'now'}`
}

interface GeoByGenderSectionProps {
  query: UseQueryResult<AdminGeoByGenderResponse, Error>
}

export function GeoByGenderSection({ query }: GeoByGenderSectionProps) {
  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-28 w-full rounded-xl" />
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-xl" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
        <div className="grid gap-4 xl:grid-cols-2">
          <Skeleton className="h-80 w-full rounded-xl" />
          <Skeleton className="h-80 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (query.isError) {
    return <QueryFeedback loading={false} error={query.error} onRetry={() => void query.refetch()} />
  }

  const data = query.data
  if (!data) {
    return null
  }

  const subtitle = buildGeoSubtitle(data.start, data.end)

  return (
    <div className="space-y-4">
      <GeoByGenderKpiCards femaleTotal={data.femaleTotal} maleTotal={data.maleTotal} subtitle={subtitle} />

      <div className="grid gap-4 xl:grid-cols-2">
        <GeoNameCountBarChart
          title="Top cities — Female"
          subtitle={subtitle}
          data={data.cities.female}
          barColor={GENDER_CHART_COLORS.female}
          genderTotal={data.femaleTotal}
        />
        <GeoNameCountBarChart
          title="Top cities — Male"
          subtitle={subtitle}
          data={data.cities.male}
          barColor={GENDER_CHART_COLORS.male}
          genderTotal={data.maleTotal}
        />
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <GeoNameCountBarChart
          title="Top states — Female"
          subtitle={subtitle}
          data={data.states.female}
          barColor={GENDER_CHART_COLORS.female}
          genderTotal={data.femaleTotal}
        />
        <GeoNameCountBarChart
          title="Top states — Male"
          subtitle={subtitle}
          data={data.states.male}
          barColor={GENDER_CHART_COLORS.male}
          genderTotal={data.maleTotal}
        />
      </div>
    </div>
  )
}

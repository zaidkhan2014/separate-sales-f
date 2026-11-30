import { MyPerformancePanel } from '@/components/sales/MyPerformancePanel'
import { useAdminActiveSalesAgentPerformance } from '@/hooks/api/useAdminActiveSales'

export default function ActiveUsersPerformancePage() {
  return (
    <MyPerformancePanel
      title="My Performance — Active Users"
      description="Your work on leads whose users were active in the selected range."
      usePerformance={useAdminActiveSalesAgentPerformance}
    />
  )
}

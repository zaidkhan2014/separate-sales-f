import { MyPerformancePanel } from '@/components/sales/MyPerformancePanel'
import { useAdminSalesAgentPerformance } from '@/hooks/api/useAdminSales'

export default function SalesPerformancePage() {
  return (
    <MyPerformancePanel
      title="My Performance"
      description="Your sales activity, pipeline and follow-ups."
      usePerformance={useAdminSalesAgentPerformance}
    />
  )
}

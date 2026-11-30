import { MyPerformancePanel } from '@/components/sales/MyPerformancePanel'
import { useAdminDeletedSalesAgentPerformance } from '@/hooks/api/useAdminDeletedSales'

export default function DeletedAccountsPerformancePage() {
  return (
    <MyPerformancePanel
      title="My Performance — Deleted Accounts"
      description="Your win-back work on deleted accounts."
      usePerformance={useAdminDeletedSalesAgentPerformance}
    />
  )
}

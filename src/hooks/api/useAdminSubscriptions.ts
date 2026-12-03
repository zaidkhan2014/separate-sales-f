import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { adminClient } from '@/api/client'
import { adminEndpoints } from '@/api/endpoints'
import type {
  AdminGrantSubscriptionRequest,
  AdminSubscriptionGrantResponse,
  AdminSubscriptionPlansResponse,
} from '@/api/types'

/** Paywall plans change rarely, so keep them for a while. */
export function useAdminGrantablePlans() {
  return useQuery({
    queryKey: ['admin-subscription-plans'],
    staleTime: 10 * 60 * 1000,
    queryFn: async () => {
      const response = await adminClient.get<AdminSubscriptionPlansResponse>(adminEndpoints.subscriptions.plans)
      return response.data
    },
  })
}

/** Every detail view that shows `subscribed` for this user. */
const DETAIL_QUERY_KEYS = [
  'admin-user-detail',
  'admin-sales-lead-detail',
  'admin-active-sales-lead-detail',
  'admin-vip-lead-detail',
] as const

export function useGrantBankTransfer(userId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (body: AdminGrantSubscriptionRequest) => {
      const response = await adminClient.post<AdminSubscriptionGrantResponse>(
        adminEndpoints.subscriptions.grant(userId),
        body,
      )
      return response.data
    },
    onSuccess: () => {
      for (const key of DETAIL_QUERY_KEYS) {
        void queryClient.invalidateQueries({ queryKey: [key, userId] })
      }
    },
  })
}

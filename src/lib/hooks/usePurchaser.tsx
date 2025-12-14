// hooks/useCustomers.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { purchaserSchema, PurchaserInput } from "@/lib/validation/purchaserScema"


export const usePurchasers = () => {
  return useQuery({
    queryKey: ["purchasers"],
    queryFn: async () => fetch("/api/purchasers").then(res => res.json()),
  })
}



export const useCreatePurchaser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: PurchaserInput) =>
      fetch("/api/purchasers/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["purchasers"] }),
  })
}


export const useUpdatePurchaser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: PurchaserInput }) =>
      fetch(`/api/purchasers/update`, {
        method: "PUT",
        body: JSON.stringify({ id, data }),
      }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["purchasers"] }),
  })
}

export const useDeletePurchaser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      fetch(`/api/purchasers/delete`, { method: "DELETE", body: JSON.stringify({ id }) }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["purchasers"] }),
  })
}

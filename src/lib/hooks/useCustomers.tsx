// hooks/useCustomers.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { CustomerInput } from "@/lib/validation/customerSchema"


export const useCustomers = () => {
  return useQuery({
    queryKey: ["customers"],
    queryFn: async () => fetch("/api/customers").then(res => res.json()),
  })
}



export const useCreateCustomer = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: CustomerInput) =>
      fetch("/api/customers/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] }),
  })
}


export const useUpdateCustomer = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CustomerInput }) =>
      fetch(`/api/customers/update`, {
        method: "PUT",
        body: JSON.stringify({ id, data }),
      }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] }),
  })
}

export const useDeleteCustomer = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      fetch(`/api/customers/delete`, { method: "DELETE", body: JSON.stringify({ id }) }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customers"] }),
  })
}

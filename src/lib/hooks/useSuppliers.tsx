// hooks/useProducts.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { SupplierInput } from "@/lib/validation/supplierSchema"


export const useSuppliers = () => {
  return useQuery({
    queryKey: ["suppliers"],
    queryFn: async () => fetch("/api/suppliers").then(res => res.json()),
  })
}



export const useCreateSupplier = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: SupplierInput) =>
      fetch("/api/suppliers/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
  })
}


export const useUpdateSupplier = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: SupplierInput }) =>
      fetch(`/api/suppliers/update`, {
        method: "PUT",
        body: JSON.stringify({ id, data }),
      }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
  })
}

export const useDeleteSupplier = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      fetch(`/api/suppliers/delete`, { method: "DELETE", body: JSON.stringify({ id }) }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["suppliers"] }),
  })
}

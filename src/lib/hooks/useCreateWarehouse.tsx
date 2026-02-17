// hooks/useWarehouses.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { WarehouseInput } from "@/lib/validation/warehouseSchema"


export const useWarehouses = () => {
  return useQuery({
    queryKey: ["warehouses"],
    queryFn: async () => fetch("/api/warehouses").then(res => res.json()),
  })
}



export const useCreateWarehouse = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: WarehouseInput) =>
      fetch("/api/warehouses/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] }),
  })
}


export const useUpdateWarehouse = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: WarehouseInput }) =>
      fetch(`/api/warehouses/update`, {
        method: "PUT",
        body: JSON.stringify({ id, data }),
      }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] }),
  })
}

export const useDeleteWarehouse = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      fetch(`/api/warehouses/delete`, { method: "DELETE", body: JSON.stringify({ id }) }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["warehouses"] }),
  })
}

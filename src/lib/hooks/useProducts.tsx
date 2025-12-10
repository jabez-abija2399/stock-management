// hooks/useProducts.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { ProductInput } from "@/lib/validation/productSchema"


export const useProducts = () => {
  return useQuery({
    queryKey: ["products"],
    queryFn: async () => fetch("/api/products").then(res => res.json()),
  })
}



export const useCreateProduct = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: ProductInput) =>
      fetch("/api/products/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  })
}


export const useUpdateProduct = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: ProductInput }) =>
      fetch(`/api/products/update`, {
        method: "PUT",
        body: JSON.stringify({ id, data }),
      }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  })
}

export const useDeleteProduct = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      fetch(`/api/products/delete`, { method: "DELETE", body: JSON.stringify({ id }) }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["products"] }),
  })
}

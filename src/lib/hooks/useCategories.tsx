// hooks/useCustomers.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { CategoryInput } from "@/lib/validation/categorySchema"


export const useCategories = () => {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => fetch("/api/categories").then(res => res.json()),
  })
}



export const useCreateCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: CategoryInput) =>
      fetch("/api/categories/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["categories"] }),
  })
}


export const useUpdateCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, data }: { id: string; data: CategoryInput }) =>
      fetch(`/api/categories/update`, {
        method: "PUT",
        body: JSON.stringify({ id, data }),
      }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["categories"] }),
  })
}

export const useDeleteCategory = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      fetch(`/api/categories/delete`, { method: "DELETE", body: JSON.stringify({ id }) }).then(res => res.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["categories"] }),
  })
}

import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Level } from "@shared/schema";

export function useLevels() {
  return useQuery<Level[]>({
    queryKey: ["/api/levels"],
  });
}

export function useCreateLevel() {
  return useMutation({
    mutationFn: async (data: { name: string }) => {
      const res = await apiRequest("POST", "/api/levels", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/levels"] });
    },
  });
}

export function useDeleteLevel() {
  return useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/levels/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/levels"] });
    },
  });
}

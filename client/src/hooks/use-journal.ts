import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

export function useCreateEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: z.infer<typeof api.entries.create.input>) => {
      const res = await fetch(api.entries.create.path, {
        method: api.entries.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to create entry");
      }
      
      return api.entries.create.responses[201].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      // Invalidate the specific student's details to refresh the timeline
      const studentId = variables.studentId;
      queryClient.invalidateQueries({ 
        queryKey: [api.students.get.path, studentId] 
      });
      // Also invalidate list if we ever show recent activity there
      queryClient.invalidateQueries({ queryKey: [api.students.list.path] });
    },
  });
}

export function useDeleteEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, studentId }: { id: number; studentId: number }) => {
      const url = buildUrl(api.entries.delete.path, { id });
      const res = await fetch(url, {
        method: api.entries.delete.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to delete entry");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ 
        queryKey: [api.students.get.path, variables.studentId] 
      });
    },
  });
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type InsertAccessCode } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useAdminStats() {
  return useQuery({
    queryKey: [api.admin.stats.path],
    queryFn: async () => {
      const res = await fetch(api.admin.stats.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch stats");
      return api.admin.stats.responses[200].parse(await res.json());
    },
  });
}

export function useAccessCodes() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const codes = useQuery({
    queryKey: [api.admin.codes.list.path],
    queryFn: async () => {
      const res = await fetch(api.admin.codes.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch codes");
      return api.admin.codes.list.responses[200].parse(await res.json());
    },
  });

  const createCode = useMutation({
    mutationFn: async (data: InsertAccessCode) => {
      const res = await fetch(api.admin.codes.create.path, {
        method: api.admin.codes.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create code");
      return api.admin.codes.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.codes.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.admin.stats.path] });
      toast({ title: "Success", description: "Access code created successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteCode = useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.admin.codes.delete.path, { id });
      const res = await fetch(url, { 
        method: api.admin.codes.delete.method,
        credentials: "include"
      });
      if (!res.ok) throw new Error("Failed to delete code");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.admin.codes.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.admin.stats.path] });
      toast({ title: "Success", description: "Access code revoked" });
    },
  });

  return { codes, createCode, deleteCode };
}

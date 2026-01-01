import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type Settings } from "@shared/routes";
import { z } from "zod";

export function useSettings(entityId: string) {
  return useQuery({
    queryKey: [api.settings.get.path, entityId],
    queryFn: async () => {
      if (!entityId) return null;
      const url = api.settings.get.path.replace(":entityId", entityId);
      const res = await fetch(url);
      if (res.status === 404) return null; 
      if (!res.ok) throw new Error("Failed to fetch settings");
      return api.settings.get.responses[200].parse(await res.json());
    },
    enabled: !!entityId,
  });
}

export function useUpdateSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ entityId, ...updates }: { entityId: string } & Partial<Settings>) => {
      const url = api.settings.update.path.replace(":entityId", entityId);
      const res = await fetch(url, {
        method: api.settings.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update settings");
      return api.settings.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.settings.get.path, variables.entityId] });
    },
  });
}

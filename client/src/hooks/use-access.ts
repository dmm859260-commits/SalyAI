import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

// Helper type for the validation response
type ValidateCodeResponse = z.infer<typeof api.auth.validateCode.responses[200]>;

export function useAccess() {
  const { toast } = useToast();

  const validateCode = useMutation({
    mutationFn: async ({ code, deviceId }: { code: string; deviceId: string }) => {
      const res = await fetch(api.auth.validateCode.path, {
        method: api.auth.validateCode.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, deviceId }),
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid or expired code");
        throw new Error("Failed to validate code");
      }

      return api.auth.validateCode.responses[200].parse(await res.json());
    },
    onSuccess: (data: ValidateCodeResponse) => {
      // Store token/session info
      localStorage.setItem("saly_token", data.token);
      localStorage.setItem("saly_vip_status", data.type);
      toast({
        title: "Access Granted",
        description: `Welcome to Saly AI${data.type === 'vip' ? ' VIP' : ''}.`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Access Denied",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const logout = () => {
    localStorage.removeItem("saly_token");
    localStorage.removeItem("saly_vip_status");
    window.location.href = "/";
  };

  return {
    validateCode,
    logout,
    isAuthenticated: !!localStorage.getItem("saly_token"),
    isVip: localStorage.getItem("saly_vip_status") === "vip",
  };
}

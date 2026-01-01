import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { z } from "zod";

// We'll use localStorage to persist the session for MVP
const SESSION_KEY = "saly_ai_session";

type ValidateCodeResponse = z.infer<typeof api.auth.validateCode.responses[200]>;

export function useAuthCode() {
  const loginMutation = useMutation({
    mutationFn: async ({ code, deviceId }: { code: string; deviceId: string }) => {
      // Create a unique device ID if one doesn't exist
      const finalDeviceId = deviceId || crypto.randomUUID();
      
      const res = await fetch(api.auth.validateCode.path, {
        method: api.auth.validateCode.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, deviceId: finalDeviceId }),
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("Invalid access code");
        throw new Error("Failed to validate code");
      }

      const data = api.auth.validateCode.responses[200].parse(await res.json());
      
      // Persist session
      localStorage.setItem(SESSION_KEY, JSON.stringify({
        token: data.token,
        type: data.type,
        deviceId: finalDeviceId
      }));
      
      return data;
    },
  });

  const logout = () => {
    localStorage.removeItem(SESSION_KEY);
    window.location.href = "/";
  };

  const getSession = () => {
    const stored = localStorage.getItem(SESSION_KEY);
    return stored ? JSON.parse(stored) : null;
  };

  return {
    login: loginMutation.mutateAsync,
    isPending: loginMutation.isPending,
    logout,
    session: getSession(),
  };
}

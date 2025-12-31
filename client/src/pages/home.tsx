import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { SiOpenai } from "react-icons/si";

export default function Home() {
  const [code, setCode] = useState("");
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleLogin = async () => {
    try {
      const res = await apiRequest("POST", "/api/auth/code", { 
        code,
        deviceId: "browser-client" 
      });
      const data = await res.json();
      
      if (data.token) {
        localStorage.setItem("saly_token", data.token);
        setLocation("/chat");
      }
    } catch (err) {
      toast({
        title: "خطأ",
        description: "رمز الدخول غير صحيح",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      <Card className="w-full max-auto max-w-md bg-zinc-900 border-zinc-800 text-white">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4 text-royal-blue">
            <SiOpenai className="w-12 h-12" />
          </div>
          <CardTitle className="text-3xl font-bold text-gold">SALY AI</CardTitle>
          <p className="text-zinc-400 mt-2">مرحباً بك في عالم الذكاء الاصطناعي الفاخر</p>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="أدخل رمز الدخول (VIP Code)"
            className="bg-zinc-800 border-zinc-700 text-right"
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
          <Button 
            className="w-full bg-royal-blue hover:bg-royal-blue/90 text-white"
            onClick={handleLogin}
          >
            دخول
          </Button>
          <div className="text-center mt-6">
            <Button 
              variant="ghost" 
              className="text-zinc-500 text-sm"
              onClick={() => window.location.href = "/api/login"}
            >
              Admin Access (Mother)
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

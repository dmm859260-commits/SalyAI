import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SiOpenai } from "react-icons/si";
import { useQuery } from "@tanstack/react-query";

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: user, isLoading } = useQuery<any>({ 
    queryKey: ["/api/me"],
    retry: false
  });

  useEffect(() => {
    if (user) {
      setLocation("/chat");
    }
  }, [user, setLocation]);

  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="w-8 h-8 border-4 border-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-black p-4">
      <Card className="w-full max-auto max-w-md bg-zinc-900 border-zinc-800 text-white shadow-2xl">
        <CardHeader className="text-center pb-8">
          <div className="flex justify-center mb-6">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-royal-blue to-gold p-[1px] shadow-2xl">
              <div className="w-full h-full rounded-3xl bg-black flex items-center justify-center">
                <SiOpenai className="w-12 h-12 text-gold" />
              </div>
            </div>
          </div>
          <CardTitle className="text-4xl font-black text-gold tracking-tighter mb-2">SALY AI</CardTitle>
          <p className="text-zinc-400 text-sm">مرحباً بك في تجربة الذكاء الاصطناعي الأكثر فخامة</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-zinc-800/50 border border-zinc-800 p-6 rounded-2xl text-center space-y-2">
            <h3 className="text-white font-bold">تسجيل دخول مباشر</h3>
            <p className="text-zinc-400 text-xs leading-relaxed">
              سجل دخولك الآن للبدء بمحادثة "سالي". إذا كنت مستخدماً جديداً، ستحصل على فترة تجريبية مجانية.
            </p>
          </div>
          
          <Button 
            className="w-full bg-gradient-to-r from-royal-blue to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white py-8 rounded-2xl font-bold text-lg shadow-lg shadow-royal-blue/20 transition-all active:scale-95"
            onClick={handleLogin}
          >
            تسجيل الدخول / البدء الآن
          </Button>

          <div className="text-center">
            <p className="text-zinc-600 text-[10px] uppercase tracking-widest font-bold">
              Powered by Replit Auth
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

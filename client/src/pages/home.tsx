import { useState, useEffect } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { LuxInput } from "@/components/LuxInput";
import { LuxButton } from "@/components/LuxButton";
import { useAccess } from "@/hooks/use-access";
import { KeyRound, ShieldCheck, Cpu, Languages } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";

const translations = {
  en: {
    title: "Saly",
    subtitle: "Luxury Intelligence. Personal. Private.",
    accessCode: "Access Code",
    placeholder: "Enter your VIP code...",
    initialize: "Initialize Session",
    encrypted: "End-to-End Encrypted",
    oneTime: "One-time Access",
    admin: "Admin Console",
    langName: "Arabic",
    direction: "ltr"
  },
  ar: {
    title: "سالي",
    subtitle: "ذكاء فاخر. شخصي. خاص.",
    accessCode: "رمز الدخول",
    placeholder: "أدخل رمز الـ VIP الخاص بك...",
    initialize: "بدء الجلسة",
    encrypted: "تشفير تام بين الطرفين",
    oneTime: "وصول لمرة واحدة",
    admin: "لوحة الإدارة",
    langName: "English",
    direction: "rtl"
  }
};

export default function Home() {
  const [code, setCode] = useState("");
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [, setLocation] = useLocation();
  const { validateCode } = useAccess();
  const { toast } = useToast();

  const t = translations[lang];

  useEffect(() => {
    // Sync language with chat preference if exists
    const savedLang = localStorage.getItem("saly_lang");
    if (savedLang === "ar" || savedLang === "en") {
      setLang(savedLang);
    }
  }, []);

  const toggleLang = () => {
    const newLang = lang === "en" ? "ar" : "en";
    setLang(newLang);
    localStorage.setItem("saly_lang", newLang);
  };

  const handleAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;

    let deviceId = localStorage.getItem("saly_device_id");
    if (!deviceId) {
      deviceId = Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem("saly_device_id", deviceId);
    }

    try {
      await validateCode.mutateAsync({ code, deviceId });
      setLocation("/chat");
    } catch (error) {
      // Error is handled in hook toast
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#050505] relative overflow-hidden flex flex-col items-center justify-center p-4 font-sans" dir={t.direction}>
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px]" />

      {/* Language Toggle */}
      <div className="fixed top-6 right-6 z-50">
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={toggleLang}
          className="text-white/50 hover:text-primary transition-colors gap-2"
        >
          <Languages className="w-4 h-4" />
          {t.langName}
        </Button>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 w-full max-w-md mx-auto text-center space-y-8"
      >
        <div className="space-y-4">
          <div className="inline-block p-4 rounded-full bg-white/5 backdrop-blur-lg border border-white/10 mb-4 shadow-2xl shadow-primary/20">
            <Cpu className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-5xl md:text-6xl font-serif font-bold tracking-tight text-white">
            {t.title}<span className="text-primary">.ai</span>
          </h1>
          <p className="text-muted-foreground text-lg font-light">
            {t.subtitle}
          </p>
        </div>

        <div className="glass-panel p-8 rounded-3xl space-y-6">
          <form onSubmit={handleAccess} className="space-y-4">
            <div className={`space-y-2 ${t.direction === 'rtl' ? 'text-right' : 'text-left'}`}>
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold mx-1">
                {t.accessCode}
              </label>
              <LuxInput 
                placeholder={t.placeholder} 
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="text-center text-lg tracking-widest font-mono uppercase"
              />
            </div>
            
            <LuxButton 
              type="submit" 
              className="w-full h-14 text-lg" 
              isLoading={validateCode.isPending}
              variant="gold"
            >
              {t.initialize}
            </LuxButton>
          </form>

          <div className="pt-4 border-t border-white/5 flex items-center justify-center gap-6 text-[10px] sm:text-xs text-muted-foreground">
             <div className="flex items-center gap-2">
               <ShieldCheck className="w-3 h-3 text-green-500" />
               <span>{t.encrypted}</span>
             </div>
             <div className="flex items-center gap-2">
               <KeyRound className="w-3 h-3 text-primary" />
               <span>{t.oneTime}</span>
             </div>
          </div>
        </div>
      </motion.div>

      {/* Admin Link */}
      <div className="fixed bottom-6 right-6">
        <Link href="/admin" className="text-xs text-muted-foreground/30 hover:text-primary transition-colors">
          {t.admin}
        </Link>
      </div>
    </div>
  );
}

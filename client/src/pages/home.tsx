import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { LuxInput } from "@/components/LuxInput";
import { LuxButton } from "@/components/LuxButton";
import { useAccess } from "@/hooks/use-access";
import { KeyRound, ShieldCheck, Cpu } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [code, setCode] = useState("");
  const [, setLocation] = useLocation();
  const { validateCode } = useAccess();
  const { toast } = useToast();

  const handleAccess = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;

    // Generate a pseudo-random device ID for fingerprinting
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
    <div className="min-h-screen w-full bg-[#050505] relative overflow-hidden flex flex-col items-center justify-center p-4">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-purple-900/20 rounded-full blur-[120px]" />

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
            Saly<span className="text-primary">.ai</span>
          </h1>
          <p className="text-muted-foreground text-lg font-light">
            Luxury Intelligence. Personal. Private.
          </p>
        </div>

        <div className="glass-panel p-8 rounded-3xl space-y-6">
          <form onSubmit={handleAccess} className="space-y-4">
            <div className="space-y-2 text-left">
              <label className="text-xs uppercase tracking-widest text-muted-foreground font-semibold ml-1">Access Code</label>
              <LuxInput 
                placeholder="Enter your VIP code..." 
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
              Initialize Session
            </LuxButton>
          </form>

          <div className="pt-4 border-t border-white/5 flex items-center justify-center gap-6 text-sm text-muted-foreground">
             <div className="flex items-center gap-2">
               <ShieldCheck className="w-4 h-4 text-green-500" />
               <span>End-to-End Encrypted</span>
             </div>
             <div className="flex items-center gap-2">
               <KeyRound className="w-4 h-4 text-primary" />
               <span>One-time Access</span>
             </div>
          </div>
        </div>
      </motion.div>

      {/* Admin Link */}
      <div className="fixed bottom-6 right-6">
        <Link href="/admin" className="text-xs text-muted-foreground/30 hover:text-primary transition-colors">
          Admin Console
        </Link>
      </div>
    </div>
  );
}

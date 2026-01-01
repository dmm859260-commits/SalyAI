import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Mic, Image as ImageIcon, Plus, Trash2, ChevronLeft, ChevronRight, Settings, Sparkles, Languages } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

const translations = {
  en: {
    newChat: "New Chat",
    logout: "Logout",
    admin: "Admin",
    salyWaiting: "Saly is waiting",
    startExperience: "Start a new conversation to experience AI",
    askAnything: "Ask Saly anything...",
    vipStatus: "VIP",
    premiumIntelligence: "Premium Intelligence",
    placeholder: "Ask Saly anything...",
    direction: "ltr",
    align: "text-left"
  },
  ar: {
    newChat: "محادثة جديدة",
    logout: "خروج",
    admin: "الإدارة",
    salyWaiting: "سالي بانتظارك",
    startExperience: "ابدأ محادثة جديدة لتجربة الذكاء الاصطناعي",
    askAnything: "اسأل سالي أي شيء...",
    vipStatus: "VIP",
    premiumIntelligence: "Premium Intelligence",
    placeholder: "اسأل سالي أي شيء...",
    direction: "rtl",
    align: "text-right"
  }
};

export default function Chat() {
  const [input, setInput] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [isResizing, setIsResizing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [lang, setLang] = useState<"en" | "ar">("en");
  const [, setLocation] = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const t = translations[lang];

  const { data: conversations } = useQuery<any[]>({ queryKey: ["/api/conversations"] });
  const { data: currentChat } = useQuery<any>({ 
    queryKey: [`/api/conversations/${activeId}`],
    enabled: !!activeId 
  });

  useEffect(() => {
    // Check authentication status
    fetch("/api/me").then(res => {
      if (!res.ok) setLocation("/");
    });
  }, [setLocation]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [currentChat?.messages]);

  const startResizing = (e: React.MouseEvent) => {
    setIsResizing(true);
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newWidth = e.clientX;
      if (newWidth > 200 && newWidth < 600) {
        setSidebarWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing]);

  const createChat = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/conversations", { title: t.newChat });
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setActiveId(data.id);
    }
  });

  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      if (!activeId) return;
      await apiRequest("POST", `/api/conversations/${activeId}/messages`, { content, language: lang });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/conversations/${activeId}`] });
    }
  });

  const handleSend = () => {
    if (!input.trim() || !activeId) return;
    sendMessage.mutate(input);
    setInput("");
  };

  const toggleLang = () => {
    setLang(prev => prev === "en" ? "ar" : "en");
  };

  return (
    <div className={`h-screen bg-black flex text-white overflow-hidden w-full max-w-full font-sans`} dir={t.direction}>
      {/* Sidebar */}
      <div 
        ref={sidebarRef}
        style={{ width: sidebarOpen ? `${sidebarWidth}px` : '0px' }}
        className={`${sidebarOpen ? (t.direction === 'rtl' ? 'border-l' : 'border-r') + ' border-zinc-800' : 'border-none'} flex flex-col bg-zinc-950 transition-all duration-300 ease-in-out relative group overflow-visible`}
      >
        <div className={`flex flex-col h-full ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'} transition-opacity duration-200 overflow-hidden`}>
          <div className="p-4">
            <Button onClick={() => createChat.mutate()} className="w-full bg-royal-blue gap-2 py-6 rounded-xl hover-elevate shadow-lg shadow-royal-blue/10 text-base font-bold">
              <Plus className="w-5 h-5" /> {t.newChat}
            </Button>
          </div>
          <ScrollArea className="flex-1 px-3">
            <div className="space-y-1 pb-6">
              {conversations?.map((c) => (
                <div 
                  key={c.id} 
                  onClick={() => setActiveId(c.id)}
                  className={`p-3 rounded-xl cursor-pointer flex justify-between items-center transition-all hover:bg-zinc-900 group border ${activeId === c.id ? "bg-zinc-900 border-zinc-700 shadow-md" : "border-transparent"}`}
                >
                  <span className={`truncate text-sm ${activeId === c.id ? "text-gold font-bold" : "text-zinc-400"}`}>{c.title}</span>
                  <Trash2 className="w-4 h-4 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500" />
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="p-4 border-t border-zinc-800">
            <Button variant="ghost" className="w-full text-zinc-500 hover:text-white py-4 rounded-xl text-sm" onClick={() => {
              localStorage.removeItem("saly_token");
              setLocation("/");
            }}>{t.logout}</Button>
          </div>
        </div>
        
        {/* Toggle Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`absolute ${t.direction === 'rtl' ? '-left-4' : '-right-4'} top-6 z-50 bg-royal-blue border border-royal-blue/50 rounded-full h-8 w-8 hover:bg-blue-600 shadow-xl transition-all ${sidebarOpen ? '' : 'rotate-180'}`}
        >
          <ChevronLeft className="w-4 h-4 text-white" />
        </Button>

        {sidebarOpen && (
          <div 
            onMouseDown={startResizing}
            className={`absolute top-0 ${t.direction === 'rtl' ? 'left-0' : 'right-0'} w-1 h-full cursor-col-resize hover:bg-royal-blue/50 transition-colors z-50`}
          />
        )}
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-black relative">
        <header className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50 backdrop-blur-xl sticky top-0 z-40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-royal-blue to-gold p-[1px] shadow-lg">
              <div className="w-full h-full rounded-xl bg-black flex items-center justify-center">
                <span className="text-gold font-black text-lg">S</span>
              </div>
            </div>
            <div>
              <h1 className="text-lg font-black text-gold tracking-tight">SALY AI</h1>
              <p className="text-[10px] text-royal-blue uppercase tracking-widest font-black opacity-80">{t.premiumIntelligence}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-zinc-500 hover:text-gold text-xs h-8 gap-2"
              onClick={toggleLang}
            >
              <Languages className="w-3 h-3" />
              {lang === 'en' ? 'Arabic' : 'English'}
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-zinc-500 hover:text-gold text-xs h-8"
              onClick={() => setLocation("/admin")}
            >
              <Settings className="w-3 h-3 mr-1" />
              {t.admin}
            </Button>
            <div className="px-3 py-1 bg-royal-blue/10 border border-royal-blue/20 rounded-full text-[9px] text-royal-blue font-black tracking-wider uppercase">
              {t.vipStatus}
            </div>
          </div>
        </header>

        <ScrollArea className="flex-1 px-4 py-6" ref={scrollRef}>
          <div className="max-w-none px-4 md:px-20 lg:px-40 space-y-6">
            {!activeId && (
              <div className="flex flex-col items-center justify-center mt-32 text-center space-y-6 relative">
                <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none overflow-hidden">
                  <h1 className="text-[25vw] font-black tracking-tighter uppercase leading-none select-none italic">
                    SALY
                  </h1>
                </div>
                <div className="w-20 h-20 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-xl transform hover:scale-105 transition-all cursor-pointer relative z-10" onClick={() => createChat.mutate()}>
                   <Sparkles className="w-8 h-8 text-gold" />
                </div>
                <div className="space-y-2 relative z-10">
                  <h2 className="text-3xl font-black text-white">{t.salyWaiting}</h2>
                  <p className="text-zinc-500 text-base max-w-xs mx-auto leading-relaxed">{t.startExperience}</p>
                </div>
              </div>
            )}
            {currentChat?.messages?.map((m: any, i: number) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                <div className={`max-w-[85%] group relative ${
                  m.role === "user" ? "order-1" : "order-2"
                }`}>
                  <div className={`p-4 rounded-2xl shadow-lg transition-all ${
                    m.role === "user" 
                      ? "bg-royal-blue text-white rounded-tr-none" 
                      : "bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-tl-none backdrop-blur-md"
                  }`}>
                    <p className={`text-base leading-relaxed ${m.role === 'user' ? (t.direction === 'rtl' ? 'text-right' : 'text-left') : (t.direction === 'rtl' ? 'text-right' : 'text-left')} whitespace-pre-wrap`}>{m.content}</p>
                  </div>
                  <div className={`mt-1 text-[9px] text-zinc-600 font-bold ${m.role === "user" ? (t.direction === 'rtl' ? 'text-right mr-1' : 'text-left ml-1') : (t.direction === 'rtl' ? 'text-left ml-1' : 'text-right mr-1')}`}>
                    {new Date().toLocaleTimeString(lang === 'ar' ? 'ar-SA' : 'en-US', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            {sendMessage.isPending && (
              <div className="flex justify-start">
                <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl rounded-tl-none backdrop-blur-sm">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-royal-blue rounded-full animate-bounce [animation-duration:0.6s]" />
                    <div className="w-2 h-2 bg-royal-blue rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.2s]" />
                    <div className="w-2 h-2 bg-royal-blue rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 md:p-6 bg-zinc-950/90 backdrop-blur-2xl border-t border-zinc-800/50">
          <div className="max-w-none px-4 md:px-20 lg:px-40">
            <div className="relative flex gap-2 items-center">
              <div className="flex gap-1">
                <Button size="icon" variant="ghost" className="h-10 w-10 rounded-xl text-zinc-500 hover:text-gold transition-all">
                  <ImageIcon className="w-5 h-5" />
                </Button>
                <Button size="icon" variant="ghost" className="h-10 w-10 rounded-xl text-zinc-500 hover:text-royal-blue transition-all">
                  <Mic className="w-5 h-5" />
                </Button>
              </div>
              
              <div className="flex-1 relative group">
                <Input 
                  className={`w-full bg-zinc-900/80 border-zinc-800 text-white ${t.align} py-6 px-4 rounded-xl focus:ring-2 focus:ring-royal-blue/20 transition-all placeholder:text-zinc-700 text-base`}
                  placeholder={t.placeholder}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  disabled={!activeId}
                />
              </div>

              <Button 
                onClick={handleSend} 
                disabled={!input.trim() || !activeId || sendMessage.isPending}
                className="bg-royal-blue hover:bg-blue-600 text-white h-12 w-12 rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50"
              >
                <Send className={`w-5 h-5 ${t.direction === 'rtl' ? '' : 'rotate-0'}`} />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

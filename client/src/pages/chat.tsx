import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Mic, Image as ImageIcon, Plus, Trash2, ChevronLeft, ChevronRight, Settings, Sparkles } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Chat() {
  const [input, setInput] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(320);
  const [isResizing, setIsResizing] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [, setLocation] = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLDivElement>(null);

  const { data: conversations } = useQuery<any[]>({ queryKey: ["/api/conversations"] });
  const { data: currentChat } = useQuery<any>({ 
    queryKey: [`/api/conversations/${activeId}`],
    enabled: !!activeId 
  });

  useEffect(() => {
    const token = localStorage.getItem("saly_token");
    if (!token) setLocation("/");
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
      const res = await apiRequest("POST", "/api/conversations", { title: "محادثة جديدة" });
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
      await apiRequest("POST", `/api/conversations/${activeId}/messages`, { content });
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

  return (
    <div className="h-screen bg-black flex text-white overflow-hidden w-full max-w-full font-sans">
      {/* Sidebar */}
      <div 
        ref={sidebarRef}
        style={{ width: sidebarOpen ? `${sidebarWidth}px` : '0px' }}
        className={`${sidebarOpen ? 'border-r border-zinc-800' : 'border-none'} flex flex-col bg-zinc-950 transition-[width,border] duration-300 ease-in-out relative group overflow-visible`}
      >
        <div className={`flex flex-col h-full ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'} transition-opacity duration-200 overflow-hidden`}>
          <div className="p-6">
            <Button onClick={() => createChat.mutate()} className="w-full bg-royal-blue gap-2 py-7 rounded-2xl hover-elevate shadow-lg shadow-royal-blue/10 text-lg font-bold">
              <Plus className="w-6 h-6" /> محادثة جديدة
            </Button>
          </div>
          <ScrollArea className="flex-1 px-4">
            <div className="space-y-2 pb-6">
              {conversations?.map((c) => (
                <div 
                  key={c.id} 
                  onClick={() => setActiveId(c.id)}
                  className={`p-5 rounded-2xl cursor-pointer flex justify-between items-center transition-all hover:bg-zinc-900 group border ${activeId === c.id ? "bg-zinc-900 border-zinc-700 shadow-xl" : "border-transparent"}`}
                >
                  <span className={`truncate text-base ${activeId === c.id ? "text-gold font-bold" : "text-zinc-400"}`}>{c.title}</span>
                  <Trash2 className="w-5 h-5 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500" />
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="p-6 border-t border-zinc-800">
            <Button variant="ghost" className="w-full text-zinc-500 hover:text-white py-6 rounded-xl" onClick={() => {
              localStorage.removeItem("saly_token");
              setLocation("/");
            }}>خروج</Button>
          </div>
        </div>
        
        {/* Resize Handle */}
        {sidebarOpen && (
          <div 
            onMouseDown={startResizing}
            className="absolute top-0 right-0 w-1 h-full cursor-col-resize hover:bg-royal-blue/50 transition-colors z-50"
          />
        )}

        {/* Toggle Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`absolute -right-5 top-1/2 -translate-y-1/2 z-50 bg-zinc-900 border border-zinc-800 rounded-full h-10 w-10 hover:bg-zinc-800 shadow-2xl transition-all ${sidebarOpen ? '' : 'rotate-180 translate-x-5'}`}
        >
          {sidebarOpen ? <ChevronLeft className="w-6 h-6 text-gold" /> : <ChevronRight className="w-6 h-6 text-gold" />}
        </Button>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-black relative">
        <header className="p-8 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50 backdrop-blur-xl sticky top-0 z-40">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-royal-blue to-gold p-[1.5px] shadow-2xl">
              <div className="w-full h-full rounded-2xl bg-black flex items-center justify-center">
                <span className="text-gold font-black text-xl">S</span>
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-black text-gold tracking-tighter">SALY AI</h1>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                <p className="text-xs text-royal-blue uppercase tracking-[0.2em] font-black opacity-80">Premium Intelligence</p>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-zinc-500 hover:text-gold transition-colors duration-300"
              onClick={() => setLocation("/admin")}
            >
              <Settings className="w-4 h-4 mr-2" />
              لوحة التحكم
            </Button>
            <div className="hidden md:flex px-4 py-2 bg-royal-blue/10 border border-royal-blue/20 rounded-2xl text-[10px] text-royal-blue font-black tracking-[0.2em] uppercase shadow-[0_0_15px_rgba(0,0,128,0.1)]">
              VIP ACCESS: ACTIVE
            </div>
          </div>
        </header>

        <ScrollArea className="flex-1 px-8 py-10" ref={scrollRef}>
          <div className="max-w-none px-4 md:px-20 lg:px-40 space-y-8">
            {!activeId && (
              <div className="flex flex-col items-center justify-center mt-40 text-center space-y-8 relative">
                {/* Background Watermark/Logo */}
                <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none overflow-hidden">
                  <h1 className="text-[25vw] font-black tracking-tighter uppercase leading-none select-none italic">
                    SALY
                  </h1>
                </div>

                <div className="w-24 h-24 rounded-[2.5rem] bg-gradient-to-br from-royal-blue/20 to-zinc-950 border border-royal-blue/30 flex items-center justify-center shadow-[0_20px_50px_rgba(0,0,0,0.8)] transform hover:scale-110 transition-all duration-500 relative z-10 group cursor-pointer" onClick={() => createChat.mutate()}>
                   <Sparkles className="w-10 h-10 text-gold group-hover:rotate-12 transition-transform duration-500" />
                   <div className="absolute inset-0 rounded-[2.5rem] bg-gold/10 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="space-y-3 relative z-10">
                  <h2 className="text-5xl font-black text-white tracking-tighter mb-2">سالي بانتظارك</h2>
                  <p className="text-zinc-400 text-xl max-w-md mx-auto leading-relaxed font-light">استكشف آفاقاً جديدة من الذكاء الاصطناعي الفاخر</p>
                </div>
              </div>
            )}
            {currentChat?.messages?.map((m: any, i: number) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"} animate-in fade-in slide-in-from-bottom-4 duration-500`}>
                <div className={`max-w-[80%] group relative ${
                  m.role === "user" ? "order-1" : "order-2"
                }`}>
                  <div className={`p-6 rounded-[2rem] shadow-2xl transition-all ${
                    m.role === "user" 
                      ? "bg-gradient-to-br from-royal-blue to-blue-800 text-white rounded-tr-none border border-white/10" 
                      : "bg-zinc-900/90 border border-zinc-800 text-zinc-100 rounded-tl-none backdrop-blur-md"
                  }`}>
                    <p className="text-lg leading-relaxed text-right whitespace-pre-wrap font-medium">{m.content}</p>
                  </div>
                  <div className={`mt-2 text-[10px] text-zinc-600 font-bold uppercase tracking-widest ${m.role === "user" ? "text-right mr-2" : "text-left ml-2"}`}>
                    {new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            {sendMessage.isPending && (
              <div className="flex justify-start">
                <div className="bg-zinc-900/50 border border-zinc-800 p-6 rounded-[2rem] rounded-tl-none backdrop-blur-sm">
                  <div className="flex gap-2">
                    <div className="w-2.5 h-2.5 bg-royal-blue rounded-full animate-bounce [animation-duration:0.8s]" />
                    <div className="w-2.5 h-2.5 bg-royal-blue rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.2s]" />
                    <div className="w-2.5 h-2.5 bg-royal-blue rounded-full animate-bounce [animation-duration:0.8s] [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-8 bg-zinc-950/90 backdrop-blur-2xl border-t border-zinc-800/50 shadow-[0_-20px_50px_rgba(0,0,0,0.3)]">
          <div className="max-w-none px-4 md:px-20 lg:px-40">
            <div className="relative flex gap-4 items-center">
              <div className="flex gap-2">
                <Button size="icon" variant="ghost" className="h-14 w-14 rounded-2xl text-zinc-500 hover:text-gold hover:bg-zinc-900 transition-all active:scale-90">
                  <ImageIcon className="w-7 h-7" />
                </Button>
                <Button size="icon" variant="ghost" className="h-14 w-14 rounded-2xl text-zinc-500 hover:text-royal-blue hover:bg-zinc-900 transition-all active:scale-90">
                  <Mic className="w-7 h-7" />
                </Button>
              </div>
              
              <div className="flex-1 relative group">
                <Input 
                  className="w-full bg-zinc-900/80 border-zinc-800 text-white text-right py-8 px-8 rounded-[2rem] focus:ring-4 focus:ring-royal-blue/10 focus:border-royal-blue/40 transition-all placeholder:text-zinc-700 text-xl font-medium shadow-inner"
                  placeholder="اسأل سالي أي شيء..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  disabled={!activeId}
                />
              </div>

              <Button 
                onClick={handleSend} 
                disabled={!input.trim() || !activeId || sendMessage.isPending}
                className="bg-gradient-to-br from-royal-blue to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white h-16 w-16 rounded-[1.5rem] shadow-[0_10px_30px_rgba(59,130,246,0.3)] transition-all active:scale-90 disabled:opacity-50 disabled:scale-100 flex items-center justify-center"
              >
                <Send className="w-7 h-7 transform -rotate-12" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Mic, Image as ImageIcon, Plus, Trash2 } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";

export default function Chat() {
  const [input, setInput] = useState("");
  const [activeId, setActiveId] = useState<number | null>(null);
  const [, setLocation] = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);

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

  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="h-screen bg-black flex text-white overflow-hidden w-full max-w-full">
      {/* Sidebar */}
      <div className={`${sidebarOpen ? 'w-80' : 'w-0'} border-r border-zinc-800 flex flex-col bg-zinc-950 transition-all duration-300 ease-in-out relative group`}>
        <div className={`flex flex-col h-full ${sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'} transition-opacity duration-200`}>
          <div className="p-4">
            <Button onClick={() => createChat.mutate()} className="w-full bg-royal-blue gap-2 py-6 rounded-xl hover-elevate">
              <Plus className="w-5 h-5" /> محادثة جديدة
            </Button>
          </div>
          <ScrollArea className="flex-1 px-4">
            <div className="space-y-2">
              {conversations?.map((c) => (
                <div 
                  key={c.id} 
                  onClick={() => setActiveId(c.id)}
                  className={`p-4 rounded-xl cursor-pointer flex justify-between items-center transition-all hover:bg-zinc-900 group ${activeId === c.id ? "bg-zinc-900 border border-zinc-800 shadow-lg" : ""}`}
                >
                  <span className={`truncate text-sm ${activeId === c.id ? "text-gold font-medium" : "text-zinc-400"}`}>{c.title}</span>
                  <Trash2 className="w-4 h-4 text-zinc-600 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500" />
                </div>
              ))}
            </div>
          </ScrollArea>
          <div className="p-4 border-t border-zinc-800">
            <Button variant="ghost" className="w-full text-zinc-500 hover:text-white py-6" onClick={() => {
              localStorage.removeItem("saly_token");
              setLocation("/");
            }}>خروج</Button>
          </div>
        </div>
        
        {/* Toggle Button Inside Sidebar Boundary */}
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={`absolute -right-4 top-1/2 -translate-y-1/2 z-50 bg-zinc-900 border border-zinc-800 rounded-full h-8 w-8 hover:bg-zinc-800 transition-transform ${sidebarOpen ? '' : 'rotate-180 translate-x-4'}`}
        >
          <Plus className={`w-4 h-4 transform transition-transform ${sidebarOpen ? 'rotate-45' : ''}`} />
        </Button>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-black relative">
        <header className="p-6 border-b border-zinc-800 flex justify-between items-center bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-royal-blue to-gold p-[1px]">
              <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                <span className="text-gold font-bold">S</span>
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gold tracking-tight">SALY AI</h1>
              <p className="text-[10px] text-royal-blue uppercase tracking-widest font-bold">Premium Assistant</p>
            </div>
          </div>
          <div className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full text-[10px] text-zinc-500 font-medium">
            VIP ACCESS
          </div>
        </header>

        <ScrollArea className="flex-1 px-6 py-8" ref={scrollRef}>
          <div className="max-w-4xl mx-auto space-y-6">
            {!activeId && (
              <div className="flex flex-col items-center justify-center mt-32 text-center space-y-6">
                <div className="w-20 h-20 rounded-3xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shadow-2xl">
                   <Plus className="w-8 h-8 text-gold" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-bold text-white">أهلاً بك في سالي</h2>
                  <p className="text-zinc-500 max-w-xs mx-auto">اختر محادثة من القائمة الجانبية أو ابدأ محادثة جديدة للبدء</p>
                </div>
              </div>
            )}
            {currentChat?.messages?.map((m: any, i: number) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] group relative ${
                  m.role === "user" ? "order-1" : "order-2"
                }`}>
                  <div className={`p-5 rounded-2xl shadow-xl transition-all ${
                    m.role === "user" 
                      ? "bg-gradient-to-br from-royal-blue to-blue-700 text-white rounded-tr-none" 
                      : "bg-zinc-900/80 border border-zinc-800 text-zinc-100 rounded-tl-none backdrop-blur-sm"
                  }`}>
                    <p className="text-base leading-relaxed text-right whitespace-pre-wrap">{m.content}</p>
                  </div>
                  <div className={`mt-1 text-[10px] text-zinc-600 ${m.role === "user" ? "text-right mr-1" : "text-left ml-1"}`}>
                    {new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            {sendMessage.isPending && (
              <div className="flex justify-start">
                <div className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-2xl rounded-tl-none">
                  <div className="flex gap-1.5">
                    <div className="w-2 h-2 bg-royal-blue rounded-full animate-bounce [animation-duration:0.6s]" />
                    <div className="w-2 h-2 bg-royal-blue rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.2s]" />
                    <div className="w-2 h-2 bg-royal-blue rounded-full animate-bounce [animation-duration:0.6s] [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-6 bg-zinc-950/80 backdrop-blur-xl border-t border-zinc-800/50">
          <div className="max-w-4xl mx-auto">
            <div className="relative flex gap-3 items-end">
              <div className="flex gap-1 mb-1">
                <Button size="icon" variant="ghost" className="h-12 w-12 rounded-xl text-zinc-500 hover:text-gold hover:bg-zinc-900 transition-colors">
                  <ImageIcon className="w-6 h-6" />
                </Button>
                <Button size="icon" variant="ghost" className="h-12 w-12 rounded-xl text-zinc-500 hover:text-royal-blue hover:bg-zinc-900 transition-colors">
                  <Mic className="w-6 h-6" />
                </Button>
              </div>
              
              <div className="flex-1 relative group">
                <Input 
                  className="w-full bg-zinc-900/80 border-zinc-800 text-white text-right py-7 px-6 rounded-2xl focus:ring-2 focus:ring-royal-blue/20 focus:border-royal-blue/50 transition-all placeholder:text-zinc-600 text-lg"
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
                className="bg-gradient-to-br from-royal-blue to-blue-700 hover:from-blue-600 hover:to-blue-800 text-white h-14 w-14 rounded-2xl shadow-lg shadow-royal-blue/20 transition-all active:scale-95 disabled:opacity-50 disabled:scale-100"
              >
                <Send className="w-6 h-6" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

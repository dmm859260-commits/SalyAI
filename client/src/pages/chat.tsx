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

  return (
    <div className="h-screen bg-black flex text-white overflow-hidden">
      {/* Sidebar */}
      <div className="w-64 border-r border-zinc-800 flex flex-col bg-zinc-950">
        <div className="p-4">
          <Button onClick={() => createChat.mutate()} className="w-full bg-royal-blue gap-2">
            <Plus className="w-4 h-4" /> محادثة جديدة
          </Button>
        </div>
        <ScrollArea className="flex-1 px-2">
          {conversations?.map((c) => (
            <div 
              key={c.id} 
              onClick={() => setActiveId(c.id)}
              className={`p-3 mb-1 rounded-md cursor-pointer flex justify-between items-center hover:bg-zinc-900 ${activeId === c.id ? "bg-zinc-900 border border-zinc-700" : ""}`}
            >
              <span className="truncate text-sm">{c.title}</span>
              <Trash2 className="w-3 h-3 text-zinc-600 hover:text-red-500" />
            </div>
          ))}
        </ScrollArea>
        <div className="p-4 border-t border-zinc-800">
          <Button variant="ghost" className="w-full text-zinc-400" onClick={() => {
            localStorage.removeItem("saly_token");
            setLocation("/");
          }}>خروج</Button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        <header className="p-4 border-b border-zinc-800 flex justify-between items-center bg-zinc-950">
          <h1 className="text-gold font-bold">SALY AI</h1>
          <div className="text-zinc-500 text-xs">VIP ACCESS</div>
        </header>

        <ScrollArea className="flex-1 p-4" ref={scrollRef}>
          <div className="max-w-3xl mx-auto space-y-4">
            {!activeId && (
              <div className="text-center mt-20 text-zinc-500">
                <p>اختر محادثة أو ابدأ واحدة جديدة</p>
              </div>
            )}
            {currentChat?.messages?.map((m: any, i: number) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] p-4 rounded-2xl ${
                  m.role === "user" 
                    ? "bg-royal-blue text-white rounded-tr-none" 
                    : "bg-zinc-900 border border-zinc-800 text-white rounded-tl-none"
                }`}>
                  <p className="text-sm leading-relaxed text-right">{m.content}</p>
                </div>
              </div>
            ))}
            {sendMessage.isPending && (
              <div className="flex justify-start">
                <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl rounded-tl-none animate-pulse">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce" />
                    <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 bg-zinc-600 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-4 bg-zinc-950 border-t border-zinc-800">
          <div className="max-w-3xl mx-auto flex gap-2 items-center">
            <Button size="icon" variant="ghost" className="text-zinc-500 hover:text-royal-blue">
              <ImageIcon className="w-5 h-5" />
            </Button>
            <div className="flex-1 relative">
              <Input 
                className="w-full bg-zinc-900 border-zinc-800 text-white text-right py-6 rounded-xl focus:ring-royal-blue"
                placeholder="اسأل سالي أي شيء..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                disabled={!activeId}
              />
            </div>
            <Button size="icon" variant="ghost" className="text-zinc-500 hover:text-royal-blue">
              <Mic className="w-5 h-5" />
            </Button>
            <Button 
              onClick={handleSend} 
              disabled={!input.trim() || !activeId || sendMessage.isPending}
              className="bg-royal-blue hover:bg-royal-blue/90 text-white p-6 rounded-xl"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

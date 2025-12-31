import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Mic, Image as ImageIcon } from "lucide-react";

export default function Chat() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [, setLocation] = useLocation();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const token = localStorage.getItem("saly_token");
    if (!token) setLocation("/");
  }, [setLocation]);

  const handleSend = async () => {
    if (!input.trim()) return;
    
    const userMsg = { role: "user", content: input };
    setMessages([...messages, userMsg]);
    setInput("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${localStorage.getItem("saly_token")}`
        },
        body: JSON.stringify({ message: input })
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: "assistant", content: data.message }]);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="h-screen bg-black flex flex-col">
      <header className="p-4 border-b border-zinc-800 flex justify-between items-center">
        <h1 className="text-gold font-bold">SALY AI CHAT</h1>
        <Button variant="ghost" className="text-zinc-400" onClick={() => {
          localStorage.removeItem("saly_token");
          setLocation("/");
        }}>خروج</Button>
      </header>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="max-w-3xl mx-auto space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <Card className={`max-w-[80%] p-3 ${
                m.role === "user" 
                  ? "bg-royal-blue text-white" 
                  : "bg-zinc-900 border-zinc-800 text-white"
              }`}>
                {m.content}
              </Card>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-zinc-800 bg-zinc-950">
        <div className="max-w-3xl mx-auto flex gap-2">
          <Button size="icon" variant="ghost" className="text-zinc-400"><ImageIcon /></Button>
          <Input 
            className="flex-1 bg-zinc-900 border-zinc-800 text-white text-right"
            placeholder="اكتب رسالتك هنا..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <Button size="icon" variant="ghost" className="text-zinc-400"><Mic /></Button>
          <Button onClick={handleSend} className="bg-royal-blue text-white"><Send /></Button>
        </div>
      </div>
    </div>
  );
}

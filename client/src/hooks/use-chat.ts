import { useState, useCallback, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

// Types derived from your schema/routes if possible, or defined here for local state
interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
}

export function useChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const { toast } = useToast();

  // Simple local storage persistence for demo purposes or fetch from API if implemented
  // For now, we'll keep local state + AI integration call
  
  const sendMessage = useMutation({
    mutationFn: async (content: string) => {
      // 1. Add user message locally immediately
      const userMsg: Message = {
        id: Date.now(),
        role: "user",
        content,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setIsTyping(true);

      // Check for image generation command
      if (content.startsWith("/image ")) {
        const prompt = content.replace("/image ", "");
        const res = await fetch("/api/generate-image", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ prompt }),
        });
        
        if (!res.ok) throw new Error("Failed to generate image");
        
        const data = await res.json();
        return { type: "image", content: data.url }; // Return URL
      }

      // Normal chat completion
      // Note: In a real app, you'd use the proper conversation ID and SSE hook
      // Here we simulate a response or call an ad-hoc endpoint if available
      // Falling back to a direct simulation for UI demonstration if backend route isn't fully wired for non-auth chat
      // BUT, we have Replit AI integration. Let's assume we use a simplified endpoint or the conversation API.
      
      // We will use the conversation API defined in replit_integrations/chat/routes.ts
      // First, ensure we have a conversation. 
      let conversationId = localStorage.getItem("saly_conversation_id");
      if (!conversationId) {
        const newConvRes = await fetch("/api/conversations", {
          method: "POST", 
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: "Chat Session" })
        });
        if (newConvRes.ok) {
          const newConv = await newConvRes.json();
          conversationId = newConv.id.toString();
          localStorage.setItem("saly_conversation_id", conversationId!);
        }
      }

      // If we still fail (e.g. auth issues), mock it for the demo to not break
      if (!conversationId) {
         await new Promise(r => setTimeout(r, 1000));
         return { type: "text", content: "I apologize, but I am currently unable to connect to my neural core. Please try again later." };
      }

      // Send message to conversation
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });

      if (!res.ok) throw new Error("Failed to send message");
      
      // Handle SSE response manually since it's a stream
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let assistantMessage = "";
      
      if (reader) {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value);
          const lines = chunk.split("\n\n");
          
          for (const line of lines) {
             if (line.startsWith("data: ")) {
                try {
                   const data = JSON.parse(line.slice(6));
                   if (data.content) {
                      assistantMessage += data.content;
                      // Update UI progressively could go here
                   }
                } catch (e) {
                   console.error("Error parsing SSE", e);
                }
             }
          }
        }
      }
      
      return { type: "text", content: assistantMessage };
    },
    onSuccess: (response) => {
      setIsTyping(false);
      const botMsg: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: response.content,
        createdAt: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, botMsg]);
      
      // Speak the response if it's text
      if (response.type === "text") {
        speak(response.content);
      }
    },
    onError: () => {
      setIsTyping(false);
      toast({
        title: "Connection Error",
        description: "Saly could not respond. Please check your connection.",
        variant: "destructive",
      });
    },
  });

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      // Try to find a good voice
      const voices = window.speechSynthesis.getVoices();
      const preferredVoice = voices.find(v => v.name.includes("Google UK English Female") || v.name.includes("Samantha"));
      if (preferredVoice) utterance.voice = preferredVoice;
      utterance.pitch = 1;
      utterance.rate = 1;
      window.speechSynthesis.speak(utterance);
    }
  };

  return {
    messages,
    sendMessage,
    isTyping,
  };
}

"use client";
import DashboardLayout from "@/components/DashboardLayout";

import { motion } from "framer-motion";
import { useState, useEffect, useRef } from "react";
import { useDisplayName } from "@/hooks/useDisplayName";
export default function ChatbotPage() {
  const { displayName, loading } = useDisplayName();
  const [messages, setMessages] = useState<
    Array<{ from: string; text: string }>
  >([]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!loading) {
      setMessages([
        {
          from: "ai",
          text: `Merhaba ${
            displayName || "Değerli Kullanıcı"
          }, sana nasıl yardımcı olabilirim ?`,
        },
      ]);
    }
  }, [loading, displayName]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { from: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    try {
      const res = await fetch("/api/openai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message: input }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Bir hata oluştu");
      }

      const aiMsg = {
        from: "ai",
        text: data.result || "Cevap alınamadı",
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      console.error("OpenAI API hatası:", error);
      setMessages((prev) => [
        ...prev,
        {
          from: "ai",
          text:
            error instanceof Error
              ? error.message
              : "Bir hata oluştu, lütfen tekrar deneyin.",
        },
      ]);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col md:p-12 py-12 h-[calc(100vh-4rem)]">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${
                message.from === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <motion.div
                className={`max-w-[70%] rounded-lg p-3 ${
                  message.from === "user"
                    ? "bg-daiet-orange/50 text-daiet-dark"
                    : "bg-daiet-green/50 text-daiet-dark"
                }`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {message.text}
              </motion.div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        <div className="border-t p-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSend()}
              placeholder="Mesajınızı yazın..."
              className="flex-1 rounded-lg border p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleSend}
              className="bg-daiet-orange text-white px-4 py-2 rounded-lg hover:bg-daiet-orange/80 transition-colors"
            >
              Gönder
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

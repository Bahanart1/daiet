"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { motion } from "framer-motion";
import { useChat } from "@/hooks/useChat";
import { Loader2, History } from "lucide-react";
import { useEffect, useRef } from "react";

export default function ChatbotPage() {
  const {
    input,
    setInput,
    messages,
    handleSend,
    isLoading,
    isLoadingMore,
    hasMore,
    loadMoreMessages,
  } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!isLoadingMore) {
      scrollToBottom();
    }
  }, [messages, isLoadingMore]);

  return (
    <DashboardLayout>
      <div className="flex flex-col md:p-12 py-12 h-[calc(100vh-4rem)]">
        <div
          className="flex-1 overflow-y-auto p-4 space-y-4"
          ref={messagesContainerRef}
        >
          {hasMore && (
            <div className="flex justify-center">
              <button
                onClick={loadMoreMessages}
                disabled={isLoadingMore}
                className={`px-4 py-2 rounded-lg bg-purple-300 text-daiet-dark hover:bg-purple-400 transition-colors ${
                  isLoadingMore
                    ? "opacity-50 cursor-not-allowed"
                    : "cursor-pointer"
                }`}
              >
                {isLoadingMore ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <History className="w-4 h-4" />
                )}
              </button>
            </div>
          )}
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
          {isLoading && (
            <div className="flex justify-start">
              <motion.div
                className="max-w-[70%] rounded-lg p-3 bg-daiet-green/50 text-daiet-dark"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Loader2 className="w-6 h-6 animate-spin" />
              </motion.div>
            </div>
          )}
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
              disabled={isLoading}
              className={`bg-daiet-orange text-white px-4 py-2 rounded-lg hover:bg-daiet-orange/80 transition-colors ${
                isLoading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {isLoading ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                "Gönder"
              )}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

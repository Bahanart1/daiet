"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { motion } from "framer-motion";
import { useChat } from "@/hooks/useChat";
import { Loader2, History } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { format } from "date-fns";
import { tr } from "date-fns/locale";
import { Timestamp } from "firebase/firestore";
import { toast } from "sonner";

interface Message {
  from: string;
  text: string;
  timestamp?: Date | Timestamp | string;
}

export default function ChatbotPage() {
  const { input, setInput, messages, handleSend, isLoading, fetchMessages } =
    useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const [fetchedData, setFetchedData] = useState<Message[]>([]);
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const groupMessagesByDate = (messages: Message[]) => {
    const groupedMessages: { [key: string]: Message[] } = {};

    messages.forEach((message) => {
      let date: Date;
      if (message.timestamp) {
        if (message.timestamp instanceof Timestamp) {
          date = message.timestamp.toDate();
        } else if (message.timestamp instanceof Date) {
          date = message.timestamp;
        } else {
          date = new Date(message.timestamp);
        }
      } else {
        date = new Date();
      }

      const dateKey = format(date, "yyyy-MM-dd");

      if (!groupedMessages[dateKey]) {
        groupedMessages[dateKey] = [];
      }
      groupedMessages[dateKey].push(message);
    });

    return groupedMessages;
  };

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "d MMMM yyyy", { locale: tr });
    } catch {
      return dateString;
    }
  };

  const handleFetchData = async () => {
    try {
      let dateToFetch: Date;
      if (!currentDate) {
        dateToFetch = new Date();
      } else {
        dateToFetch = new Date(currentDate);
        dateToFetch.setDate(dateToFetch.getDate() - 1);
      }

      let attempts = 0;
      const maxAttempts = 30;
      let foundMessages = false;

      while (!foundMessages && attempts < maxAttempts) {
        try {
          const result = await fetchMessages(dateToFetch);
          
          // Check if result exists and has messages property
          if (!result) {
            console.error("Failed to fetch messages: No result returned");
            toast.error("Mesajlar yüklenirken bir hata oluştu");
            break;
          }
          
          const { messages: newMessages, hasMore } = result;

          if (newMessages && newMessages.length > 0) {
            foundMessages = true;
            const uniqueNewMessages = newMessages.filter((newMsg) => {
              return !fetchedData.some((existingMsg) => {
                const existingTimestamp =
                  existingMsg.timestamp instanceof Date
                    ? existingMsg.timestamp
                    : existingMsg.timestamp instanceof Timestamp
                    ? existingMsg.timestamp.toDate()
                    : new Date(existingMsg.timestamp || "");

                const newTimestamp =
                  newMsg.timestamp instanceof Date
                    ? newMsg.timestamp
                    : newMsg.timestamp instanceof Timestamp
                    ? newMsg.timestamp.toDate()
                    : new Date(newMsg.timestamp || "");

                return (
                  existingMsg.text === newMsg.text &&
                  existingMsg.from === newMsg.from &&
                  existingTimestamp.getTime() === newTimestamp.getTime()
                );
              });
            });

            setFetchedData((prevData) => [...uniqueNewMessages, ...prevData]);
            setCurrentDate(dateToFetch);
            break;
          }

          // If no messages found and we've reached the limit of hasMore being false
          if (!hasMore) {
            break;
          }

          dateToFetch.setDate(dateToFetch.getDate() - 1);
          attempts++;
        } catch (innerError) {
          console.error("Error in message fetch attempt:", innerError);
          attempts++;
          // Continue to next attempt
        }
      }

      if (!foundMessages) {
        toast.info("Daha eski mesaj bulunamadı");
      }
    } catch (error) {
      console.error("Error in handleFetchData:", error);
      toast.error("Mesajlar yüklenirken bir hata oluştu");
    }
  };

  const groupedMessages = groupMessagesByDate([...fetchedData, ...messages]);

  return (
    <DashboardLayout>
      <div className="flex flex-col md:p-12 py-12 h-[calc(100vh-4rem)]">
        <div
          className="flex-1 overflow-y-auto p-4 space-y-4"
          ref={messagesContainerRef}
        >
          <div className="flex justify-center">
            <button
              onClick={handleFetchData}
              className={`px-4 py-2 rounded-lg bg-purple-300 text-daiet-dark hover:bg-purple-400 transition-colors cursor-pointer`}
            >
              <History className="w-4 h-4" />
            </button>
          </div>
          {Object.entries(groupedMessages).map(([date, messages]) => (
            <div key={date} className="space-y-4">
              <div className="flex justify-center">
                <div className="bg-gray-100 px-4 py-1 rounded-full text-sm text-gray-600">
                  {formatDate(date)}
                </div>
              </div>
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex ${
                    message.from === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <motion.div
                    className={`max-w-[70%] rounded-lg p-3 m-3 ${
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

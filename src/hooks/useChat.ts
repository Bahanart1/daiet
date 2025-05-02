import { useEffect, useState } from "react";
import { sendChatMessage } from "@/services/firestore/chatService";
import { useDisplayName } from "@/hooks/useDisplayName";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { toast } from "sonner";

export function useChat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ from: string; text: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { displayName, loading } = useDisplayName();

  const fetchMessages = async (date?: Date) => {
    const ref = collection(db, "chats", auth.currentUser?.uid || "", "messages");
    const q = query(ref, orderBy("timestamp", "asc"));
    const snapshot = await getDocs(q);
    const data = snapshot.docs.map(doc => ({
      from: doc.data().from as string,
      text: doc.data().text as string,
      timestamp: doc.data().timestamp
    }));

    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const filteredData = data.filter(message => {
        const messageDate = message.timestamp instanceof Date ? message.timestamp : message.timestamp.toDate();
        return messageDate >= startOfDay && messageDate <= endOfDay;
      });

      if (filteredData.length === 0) {
        // If no messages for the requested date, find the most recent messages before that date
        const previousMessages = data.filter(message => {
          const messageDate = message.timestamp instanceof Date ? message.timestamp : message.timestamp.toDate();
          return messageDate < startOfDay;
        });

        if (previousMessages.length > 0) {
          // Get the most recent date from previous messages
          const mostRecentDate = previousMessages.reduce((latest, message) => {
            const messageDate = message.timestamp instanceof Date ? message.timestamp : message.timestamp.toDate();
            return messageDate > latest ? messageDate : latest;
          }, new Date(0));

          // Filter messages from the most recent date
          const mostRecentMessages = previousMessages.filter(message => {
            const messageDate = message.timestamp instanceof Date ? message.timestamp : message.timestamp.toDate();
            const messageDateStr = messageDate.toDateString();
            return messageDateStr === mostRecentDate.toDateString();
          });

          return { messages: mostRecentMessages, hasMore: true };
        }
        return { messages: [], hasMore: false };
      }
      return { messages: filteredData, hasMore: true };
    }

    if (data.length === 0) {
      toast.error("Mesaj bulunamadı");
      return { messages: [], hasMore: false };
    }
    return { messages: data, hasMore: true };
  };
  useEffect(() => {
    if (loading) return;
    if (messages.length === 0) {
      setMessages([{ from: "ai", text: `Merhaba ${displayName || "Değerli Kullanıcı"}, sana nasıl yardımcı olabilirim ?` }]);
    }
  }, [loading, displayName, messages.length]);

  const handleSend = async () => {
    if (!input.trim()) return; 
    const userMsg = { from: "user", text: input };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    const { success, result, error } = await sendChatMessage(input);
    const aiMsg = {
      from: "ai",
      text: success ? result || "Cevap alınamadı" : error || "Hata oluştu",
    };
    setMessages((prev) => [...prev, aiMsg]);
    setIsLoading(false);
  };
  return {
    input,
    setInput,
    messages,
    setMessages,
    handleSend,
    isLoading,
    fetchMessages,
  };
}
import { useEffect, useState, useRef } from "react";
import { sendChatMessage } from "@/services/firestore/chatService";
import { useDisplayName } from "@/hooks/useDisplayName";
import { collection, query, orderBy, limit, getDocs, startAfter, DocumentData } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";

export function useChat() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<{ from: string; text: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const lastMessageRef = useRef<DocumentData | null>(null);
  const { displayName, loading } = useDisplayName();

  const fetchMessages = async (isInitial = false) => {
    const user = auth.currentUser;
    if (!user) return;

    const messagesRef = collection(db, "chats", user.uid, "messages");
    let q = query(messagesRef, orderBy("timestamp", "desc"), limit(5));

    if (!isInitial && lastMessageRef.current) {
      q = query(messagesRef, orderBy("timestamp", "desc"), startAfter(lastMessageRef.current), limit(5));
    }

    const querySnapshot = await getDocs(q);
    const newMessages = querySnapshot.docs.map(doc => ({
      from: doc.data().from,
      text: doc.data().text
    }));

    if (querySnapshot.docs.length < 2) {
      setHasMore(false);
    }

    if (querySnapshot.docs.length > 0) {
      lastMessageRef.current = querySnapshot.docs[querySnapshot.docs.length - 1];
    }

    if (isInitial) {
      setMessages(newMessages.reverse());
    } else {
      setMessages(prev => [...newMessages.reverse(), ...prev]);
    }
  };

  useEffect(() => {
    const initialFetch = async () => {
      await fetchMessages(true);
      if (messages.length === 0 && !loading) {
        setMessages([
          {
            from: "ai",
            text: `Merhaba ${
              displayName || "Değerli Kullanıcı"
            }, sana nasıl yardımcı olabilirim ?`,
          },
        ]);
      }
    };
    initialFetch();
  }, [loading, displayName, messages.length]);

  const loadMoreMessages = async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    await fetchMessages();
    setIsLoadingMore(false);
  };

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
    isLoadingMore,
    hasMore,
    loadMoreMessages,
  };
}
import { getAuth } from "firebase/auth";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function sendChatMessage(message: string): Promise<{ success: boolean; result?: string; error?: string }> {
  try {
    const res = await fetch("/api/openai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Bir hata oluştu");

    const auth = getAuth();
    const user = auth.currentUser;

    if (user) {
      const messagesRef = collection(db, "chats", user.uid, "messages");

      await addDoc(messagesRef, {
        from: "user",
        text: message,
        timestamp: serverTimestamp(),
      });

      await addDoc(messagesRef, {
        from: "ai",
        text: data.result || "Cevap alınamadı",
        timestamp: serverTimestamp(),
      });
    }

    return { success: true, result: data.result };
  } catch (error) {
    console.error("ChatService error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Bilinmeyen bir hata oluştu",
    };
  }
}
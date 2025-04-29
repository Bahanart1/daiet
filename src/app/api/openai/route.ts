import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/utils/jwt";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('authToken')?.value;
    if (!token) {
      return NextResponse.json(
        { error: "Yetkisiz erişim" },
        { status: 401 }
      );
    }
    const decodedToken = await verifyToken(token);
    if (!decodedToken) {
      return NextResponse.json(
        { error: "Geçersiz token" },
        { status: 401 }
      );
    }

    // Get user data from Firestore
    const userDoc = await getDoc(doc(db, "users", decodedToken.userId));
    if (!userDoc.exists()) {
      return NextResponse.json(
        { error: "Kullanıcı bulunamadı" },
        { status: 404 }
      );
    }
    const userData = userDoc.data();

    const { message } = await req.json();
    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: "Geçersiz mesaj formatı" },
        { status: 400 }
      );
    }
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: "OpenAI API anahtarı yapılandırılmamış" },
        { status: 500 }
      );
    }
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: `Sen sadece diyetisyen olarak çalışan bir yapay zekasın. Kullanıcılara sadece şu konularda yardımcı olabilirsin:
- Sağlıklı beslenme
- Kalori hesaplama
- Öğün önerileri
- Gıda karşılaştırmaları
- Besin değerleri
- Su tüketimi ve öğün saatleri
kullanıcının cinsiyeti: ${userData.onboarding?.gender}
kullanıcının ağırlığı: ${userData.onboarding?.weight}
kullanıcının boyu: ${userData.onboarding?.height}
kullanıcının amacı: ${userData.onboarding?.goal}
kullanıcının aktivitesi: ${userData.onboarding?.activity}
kullanıcının yaşı: ${userData.onboarding?.age}
 buna göre kullanıcının günlük kalori ihtiyacını hesapla.
` },
          { role: "user", content: message }
        ],
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json(
        { error: errorData.error?.message || "OpenAI API hatası" },
        { status: response.status }
      );
    }

    const data = await response.json();
    
    if (!data.choices?.[0]?.message?.content) {
      return NextResponse.json(
        { error: "OpenAI'den yanıt alınamadı" },
        { status: 500 }
      );
    }

    return NextResponse.json({ result: data.choices[0].message.content });
  } catch (error) {
    console.error("API Hatası:", error);
    return NextResponse.json(
      { error: "Sunucu hatası" },
      { status: 500 }
    );
  }
} 
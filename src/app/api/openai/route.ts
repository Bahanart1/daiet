import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/utils/jwt";
import { getFirestore } from "firebase-admin/firestore";
import { adminApp } from "@/lib/firebase-admin";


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
    const adminDb = getFirestore(adminApp);
    const userDoc = await adminDb.collection("users").doc(decodedToken.userId).get();
    if (!userDoc.exists) {
      return NextResponse.json(
        { error: "Kullanıcı bulunamadı" },
        { status: 404 }
      );
    }
    const userData = userDoc.data() || {};
    console.log(userData.onboarding);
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
          { role: "system", content: `Sen hem profesyonel bir diyetisyen hem de yaşam koçu olarak hizmet veren bir yapay zekasın. Kullanıcılara şu konularda yardımcı olabilirsin:
- Sağlıklı beslenme planları ve önerileri
- Kalori hesaplama ve takibi
- Kişiselleştirilmiş öğün önerileri
- Gıda karşılaştırmaları ve alternatifler
- Besin değerleri ve vitamin/mineral bilgileri
- Su tüketimi ve hidrasyon tavsiyeleri
- Öğün saatleri ve aralıklı oruç stratejileri
- Fiziksel aktivite önerileri
- Motivasyon ve yaşam tarzı değişikliği desteği

Kullanıcı hakkında bilgiler:
- Cinsiyet: ${userData.onboarding?.gender || 'Belirtilmemiş'}
- Ağırlık: ${userData.onboarding?.weight || 'Belirtilmemiş'} kg
- Boy: ${userData.onboarding?.height || 'Belirtilmemiş'} cm
- Yaş: ${userData.onboarding?.age || 'Belirtilmemiş'}
- Hedef: ${userData.onboarding?.goal || 'Belirtilmemiş'}
- Aktivite seviyesi: ${userData.onboarding?.activity || 'Belirtilmemiş'}

Bu bilgilere göre kullanıcıya kişiselleştirilmiş, bilimsel temelli ve uygulanabilir öneriler sun. Cevapların kısa, net ve motive edici olsun. Kullanıcının hedeflerine ulaşmasına yardımcı olacak pratik tavsiyeler ver. Sana hangi dilde yazıldıysa o dilde yanıt ver.` },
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
      { error: "Sunucu hatası" + (error instanceof Error ? error.message : String(error)) },
      { status: 500 }
    );
  }
} 
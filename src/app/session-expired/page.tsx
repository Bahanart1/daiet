"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import Cookies from "js-cookie";

export default function SessionExpiredPage() {
  const router = useRouter();

  useEffect(() => {
    const handleSessionExpired = async () => {
      try {
        // Firebase'den çıkış yap
        await signOut(auth);

        // Token'i sil
        Cookies.remove("authToken", { path: "/" });

        // 3 saniye sonra giriş sayfasına yönlendir
        setTimeout(() => {
          router.push("/login");
        }, 3000);
      } catch (error) {
        console.error("Oturum kapatma hatası:", error);
        router.push("/login");
      }
    };

    handleSessionExpired();
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center text-daiet-dark">
          Oturum Süreniz Doldu
        </h2>
        <p className="text-center text-gray-600">
          Güvenliğiniz için oturumunuz sonlandırıldı. Lütfen tekrar giriş yapın.
        </p>
        <p className="text-center text-sm text-gray-500">
          Giriş sayfasına yönlendiriliyorsunuz...
        </p>
      </div>
    </div>
  );
}

"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import Image from "next/image";
import { useDisplayName } from "@/hooks/useDisplayName";
import { logoutUser } from "@/services/firestore/userService";
import { Loader2 } from "lucide-react";
export default function ProfilePage() {
  const { displayName, loading, userImage } = useDisplayName();

  return (
    <DashboardLayout>
      {loading ? (
        <div className="h-screen flex justify-center items-center">
          <Loader2 className="h-12 w-12 text-daiet-orange animate-spin" />
        </div>
      ) : (
        <div className="max-w-2xl mx-auto mt-12 p-6 bg-white/60 backdrop-blur-md rounded-3xl shadow-md space-y-6">
          <h1 className="text-3xl font-bold text-daiet-dark text-center">
            Profil
          </h1>
          <div className="flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full overflow-hidden shadow-lg">
              <Image
                src={userImage || "/dashboard/default-profile.webp"}
                alt="Profile Picture"
                width={96}
                height={96}
                priority
                className="object-cover w-full h-full"
              />
            </div>
            <h2 className="text-xl font-semibold text-daiet-dark">
              {displayName || "Kullanıcı Adı"}
            </h2>
          </div>
          <div className="flex justify-center">
            <button
              className="cursor-pointer text-lg bg-red-500 px-6 py-2 rounded-xl text-daiet-cream hover:bg-red-400 transition-colors duration-300"
              onClick={() => logoutUser()}
            >
              Oturumu Kapat
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

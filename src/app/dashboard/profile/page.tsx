"use client";
import DashboardLayout from "@/components/DashboardLayout";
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
        <div>
          <div className="flex  items-center">
            <div className="w-16 h-16">
              <Image
                src={userImage || "/dashboard/default-profile.webp"}
                alt="Profile Picture"
                width={100}
                height={100}
                priority
              />
            </div>
            <h2>{displayName}</h2>
          </div>
          <div>
            <button
              className="cursor-pointer text-lg bg-red-500 px-4 py-2 rounded-2xl text-daiet-cream hover:bg-red-400 transition-colors duration-300"
              onClick={() => logoutUser()}
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

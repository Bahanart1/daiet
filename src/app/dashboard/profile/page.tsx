"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import Image from "next/image";
import { useDisplayName } from "@/hooks/useDisplayName";
import { logoutUser } from "@/services/firestore/userService";
import {
  Loader2,
  User,
  Scale,
  Ruler,
  Droplets,
  Target,
  Activity,
  Utensils,
  LogOut,
  Calendar,
} from "lucide-react";
import { useGetUser } from "@/hooks/useGetUser";

export default function ProfilePage() {
  const {
    displayName,
    loading: displayNameLoading,
    userImage,
  } = useDisplayName();
  const {
    userData,
    loading: userDataLoading,
    error: userDataError,
  } = useGetUser();

  return (
    <DashboardLayout>
      {userDataError && (
        <div className="h-screen flex justify-center items-center">
          <p className="text-daiet-dark">{userDataError}</p>
        </div>
      )}
      {displayNameLoading || userDataLoading ? (
        <div className="h-screen flex justify-center items-center">
          <Loader2 className="h-12 w-12 text-daiet-orange animate-spin" />
        </div>
      ) : (
        <div className="max-w-2xl mx-auto mt-12 p-6 bg-white/60 backdrop-blur-md rounded-3xl shadow-md space-y-6">
          <h1 className="text-3xl font-bold text-daiet-dark text-center">
            Profile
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
            <h2 className="text-xl md:text-2xl font-semibold text-daiet-dark">
              {displayName || "Kullanıcı Adı"}
            </h2>
            <p className="text-daiet-dark/80">{userData?.email}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <User className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Gender</p>
                <p className="font-medium text-daiet-dark">
                  {userData?.onboarding?.gender === "male"
                    ? "Male"
                    : userData?.onboarding?.gender === "female"
                    ? "Female"
                    : "Other"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Calendar className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Age</p>
                <p className="font-medium text-daiet-dark">
                  {userData?.onboarding?.age} years
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Scale className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Weight</p>
                <p className="font-medium text-daiet-dark">
                  {userData?.onboarding?.weight} kg
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Ruler className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Height</p>
                <p className="font-medium text-daiet-dark">
                  {userData?.onboarding?.height} cm
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Droplets className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Water Target</p>
                <p className="font-medium text-daiet-dark">
                  {userData?.onboarding?.waterTarget} ml
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Target className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Goal</p>
                <p className="font-medium text-daiet-dark">
                  {userData?.onboarding?.goal === "lose_weight"
                    ? "Lose Weight"
                    : userData?.onboarding?.goal === "gain_weight"
                    ? "Gain Weight"
                    : "Maintain Weight"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Activity className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Activity Level</p>
                <p className="font-medium text-daiet-dark">
                  {userData?.onboarding?.activityLevel === "low"
                    ? "Low"
                    : userData?.onboarding?.activityLevel === "moderate"
                    ? "Moderate"
                    : "High"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Utensils className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Diet Preference</p>
                <p className="font-medium text-daiet-dark">
                  {userData?.onboarding?.dietPreference === "vegetarian"
                    ? "Vegetarian"
                    : userData?.onboarding?.dietPreference === "vegan"
                    ? "Vegan"
                    : "Omnivore"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-8">
            <button
              className="flex items-center gap-2 cursor-pointer text-lg bg-red-500 px-6 py-2 rounded-xl text-daiet-cream hover:bg-red-400 transition-colors duration-300"
              onClick={() => logoutUser()}
            >
              <LogOut className="w-5 h-5" />
              Oturumu Kapat
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

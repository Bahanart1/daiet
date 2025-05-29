import React from "react";
import { useDisplayName } from "@/hooks/useDisplayName";
import { Loader2 } from "lucide-react";
const WelcomeSection = () => {
  const { displayName, loading } = useDisplayName();
  const getCurrentGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <>
      {loading ? (
        <div className="flex items-center justify-center">
          <Loader2 className="w-12 h-12 animate-spin text-daiet-orange" />
        </div>
      ) : (
        <div className="bg-gradient-to-r from-daiet-orange/10 to-daiet-green/10 rounded-2xl p-6 mb-6 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
                {getCurrentGreeting()}, {displayName} 👋
              </h1>
              <p className="text-gray-600 text-sm sm:text-base">
                Ready to make today amazing? Let&apos;s track your wellness
                journey.
              </p>
            </div>
            <div className="hidden sm:block">
              <div className="w-16 h-16 bg-gradient-to-br from-daiet-orange to-daiet-green rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                {displayName?.charAt(0).toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default WelcomeSection;

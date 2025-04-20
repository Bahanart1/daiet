import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";

export default function DashboardDiscoverPage() {
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserName(user.displayName || "User");
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="w-full bg-daiet-cream p-6 space-y-6">
      <div className="text-2xl font-semibold text-daiet-dark">
        Good to see you, {userName} 👋
      </div>
      <div className="bg-white rounded-xl p-4 shadow-sm space-y-2">
        <h2 className="text-lg font-medium text-daiet-dark">
          Today&apos;s Summary
        </h2>
        <p className="text-sm text-gray-600">
          You&apos;ve logged 2 meals and drank 4 glasses of water today. Keep it
          up!
        </p>
      </div>
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h2 className="text-lg font-medium text-daiet-dark">
          Daiet Assistant says:
        </h2>
        <p className="text-sm text-gray-600 mt-2">
          Consider adding more fiber to your dinner for better digestion 🌿
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="text-md font-medium text-daiet-dark mb-2">
            Water Intake
          </h3>
          <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
            <div className="bg-daiet-green h-full w-[66%]"></div>
          </div>
          <p className="text-sm text-gray-500 mt-1">4 / 6 glasses</p>
        </div>
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="text-md font-medium text-daiet-dark mb-2">Calories</h3>
          <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
            <div className="bg-daiet-orange h-full w-[45%]"></div>
          </div>
          <p className="text-sm text-gray-500 mt-1">820 / 1800 kcal</p>
        </div>
      </div>
    </div>
  );
}

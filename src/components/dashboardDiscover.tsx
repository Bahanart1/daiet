import { useDisplayName } from "@/hooks/useDisplayName";
import { Loader2 } from "lucide-react";
export default function DashboardDiscoverPage() {
  const { displayName, loading } = useDisplayName();

  return (
    <div className="w-full bg-daiet-cream p-6 space-y-6">
      {loading ? (
        <div className="text-2xl text-daiet-orange animate-spin">
          <Loader2 className="w-8 h-8 " />
        </div>
      ) : (
        <div className="text-2xl font-semibold text-daiet-dark">
          Good to see you, {displayName} 👋
        </div>
      )}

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

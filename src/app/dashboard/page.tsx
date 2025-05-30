"use client";
import WelcomeSection from "@/components/discoverComps/welcomeSection";
import MoodTracker from "@/components/discoverComps/moodTracker";
import AISuggestion from "@/components/discoverComps/aiSuggestion";
import WaterTracker from "@/components/discoverComps/waterTracker";
import CaloriesTracker from "@/components/discoverComps/caloriesTracker";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
export default function Dashboard() {
  return (
    <>
      <DashboardLayout>
        <main className="p-12 flex flex-col lg:flex-row justify-center gap-6 overflow-hidden">
          <div className="w-full bg-daiet-cream p-6 space-y-6">
            <WelcomeSection />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Left Column */}
              <div className="space-y-6">
                <MoodTracker />
                <AISuggestion />
              </div>
              {/* Middle Column */}
              <div className="space-y-6">
                <WaterTracker />
              </div>
              {/* Right Column */}
              <div className="space-y-6">
                <CaloriesTracker />
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {[
                    {
                      icon: "📊",
                      label: "View Stats",
                      color: "from-blue-400 to-blue-500",
                    },
                    {
                      icon: "🏋️‍♀️",
                      label: "Add Exercise",
                      color: "from-purple-400 to-purple-500",
                    },
                  ].map((action, index) => (
                    <button
                      key={action.label}
                      className={`bg-gradient-to-br ${action.color} text-white rounded-2xl p-4 text-center hover:scale-105 transform transition-all duration-300 shadow-sm hover:shadow-md`}
                      style={{ animationDelay: `${index * 0.1}s` }}
                    >
                      <div className="text-2xl mb-2">{action.icon}</div>
                      <div className="text-sm font-medium">{action.label}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>
      </DashboardLayout>
    </>
  );
}

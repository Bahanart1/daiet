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
              </div>
            </div>
          </div>
        </main>
      </DashboardLayout>
    </>
  );
}

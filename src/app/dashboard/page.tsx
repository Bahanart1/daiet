"use client";
import DashboardLayout from "@/components/DashboardLayout";
import DashboardLeftBar from "@/components/dashboardLeftBar";
export default function Dashboard() {
  return (
    <DashboardLayout>
      <main className="p-8 flex flex-col lg:flex-row justify-center gap-6 overflow-hidden">
        <DashboardLeftBar />
      </main>
    </DashboardLayout>
  );
}

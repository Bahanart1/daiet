"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import DashboardDiscover from "@/components/dashboard/dashboardDiscover";
export default function Dashboard() {
  return (
    <DashboardLayout>
      <main className="p-8 flex flex-col lg:flex-row justify-center gap-6 overflow-hidden">
        <DashboardDiscover />
      </main>
    </DashboardLayout>
  );
}

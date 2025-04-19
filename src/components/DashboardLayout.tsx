import { ReactNode } from "react";
import DashboardSideBar from "./dashboardSideBar";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex">
      <DashboardSideBar />
      <main className="flex-1">{children}</main>
    </div>
  );
}

import { ReactNode } from "react";
import DashboardNavbar from "./dashboardNavbar";
export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <DashboardNavbar />
      <main className="overflow-auto p-4">{children}</main>
    </>
  );
}

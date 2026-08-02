import DashboardSideBar from "@/components/DashboardSideBar";
import React from "react";
import { Outlet } from "react-router-dom";

const Dashboard = () => {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <DashboardSideBar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};

export default Dashboard;

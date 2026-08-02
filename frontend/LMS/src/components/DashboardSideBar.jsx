import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, Home, BarChart3 } from "lucide-react";
import ThemeToggle from "./ThemeToggle";

const DashboardSideBar = () => {
  const navItems = [
    { to: "/", label: "Home", icon: Home },
    { to: "/dashboard", label: "Analytics", icon: BarChart3 },
    { to: "/dashboard/dashboardProduct", label: "Courses", icon: ShoppingBag },
  ];

  return (
    <div className="w-64 bg-white dark:bg-slate-950 shadow-xl border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between h-screen sticky top-0 transition-colors duration-300">
      <div>
        <div className="p-6 border-b border-slate-200 dark:border-slate-800">
          <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
            EduSmart
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-1">
            Admin Dashboard
          </p>
        </div>

        <nav className="p-4 space-y-1">
          {navItems.map((item, index) => (
            <NavLink
              key={index}
              to={item.to}
              end={item.to === "/dashboard"}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer
                ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-500/10 hover:bg-emerald-700"
                    : "text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white hover:shadow-md"
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Theme Toggle at Bottom */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">Appearance</span>
        <ThemeToggle />
      </div>
    </div>
  );
};

export default DashboardSideBar;

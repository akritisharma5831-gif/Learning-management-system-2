import { useGetDailyData, useGetDataHook } from "@/hooks/analytic.hook";
import React, { useMemo } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const DashboardAnalytics = () => {
  const { data, isLoading: isDataLoading } = useGetDataHook();

  const { startDate, endDate } = useMemo(() => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 6); // last 7 days
    end.setDate(end.getDate() + 2);
    const toStr = (d) => d.toISOString().split("T")[0];

    return {
      startDate: toStr(start),
      endDate: toStr(end),
    };
  }, []);

  const { data: dailyData, isLoading } = useGetDailyData(startDate, endDate);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 space-y-10 transition-colors duration-300">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-slate-50 tracking-tight">Analytics Overview</h1>
        <p className="text-slate-500 dark:text-slate-400 font-medium mt-1">
          Track platform performance, metrics, and revenue
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        <StatCard title="Total Courses" value={data?.courses} isLoading={isDataLoading} />
        <StatCard title="Enrollments" value={data?.totalEntrollments} isLoading={isDataLoading} />
        <StatCard title="Revenue" value={data?.totalRevenue !== undefined ? `₹ ${data.totalRevenue}` : undefined} isLoading={isDataLoading} />
        <StatCard title="Users" value={data?.users} isLoading={isDataLoading} />
      </div>

      {/* Chart Section */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-6 md:p-8 transition-colors duration-300">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50 tracking-tight">
              Revenue Trend
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Last 7 days performance metrics</p>
          </div>
        </div>

        {isLoading ? (
          <ChartSkeleton />
        ) : (
          <div className="h-[55vh]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dailyData || []}>
                <CartesianGrid stroke="rgba(148, 163, 184, 0.12)" strokeDasharray="3 3" />
                <XAxis 
                  dataKey="date" 
                  stroke="rgba(148, 163, 184, 0.4)" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <YAxis 
                  stroke="rgba(148, 163, 184, 0.4)" 
                  fontSize={12} 
                  tickLine={false} 
                  axisLine={false} 
                  tickFormatter={(val) => `₹${val}`}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: "rgba(15, 23, 42, 0.95)", 
                    border: "none", 
                    borderRadius: "12px",
                    color: "#fff"
                  }} 
                  formatter={(value) => [`₹ ${value}`, "Revenue"]} 
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={false}
                  activeDot={{ r: 6, strokeWidth: 0, fill: "#10b981" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardAnalytics;

const StatCard = ({ title, value, isLoading }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-md border border-slate-100 dark:border-slate-800 p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300">
    <p className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</p>
    {isLoading ? (
      <div className="h-9 w-24 bg-slate-200/80 dark:bg-slate-800 rounded-lg animate-pulse mt-2" />
    ) : (
      <h2 className="text-3xl font-black text-slate-900 dark:text-slate-50 mt-2 tracking-tight">{value ?? "-"}</h2>
    )}
  </div>
);

const ChartSkeleton = () => (
  <div className="h-[55vh] flex items-center justify-center">
    <div className="animate-pulse w-full h-full bg-slate-100 dark:bg-slate-800 rounded-2xl" />
  </div>
);

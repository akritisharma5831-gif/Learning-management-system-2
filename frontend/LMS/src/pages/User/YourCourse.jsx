import { useGetAllPurchaseCourse } from "@/hooks/course.hook";
import { BookOpen, Clock, Play, ChevronRight, Download } from "lucide-react";
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { generateCertificatePDF } from "@/utils/generateCertificate";
import { useUserStore } from "@/Store/user.store";

const CourseCardProgress = ({ courseId, courseTitle, category, modulesCount = 0 }) => {
  const { user } = useUserStore();
  const [progress, setProgress] = useState({ percentage: 0, completed: 0, total: 0 });

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`course_progress_${courseId}`);
      const completedIds = saved ? JSON.parse(saved) : [];
      const completed = completedIds.length;
      const total = modulesCount || 1;
      const percentage = Math.min(Math.round((completed / total) * 100), 100);
      setProgress({ percentage, completed, total });
    } catch {
      setProgress({ percentage: 0, completed: 0, total: modulesCount || 1 });
    }
  }, [courseId, modulesCount]);

  const getStatusBadge = (pct) => {
    if (pct === 100) {
      return (
        <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
          ✓ Completed
        </span>
      );
    }
    if (pct > 0) {
      return (
        <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950/80 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
          ⚡ In Progress
        </span>
      );
    }
    return (
      <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
        ○ Not Started
      </span>
    );
  };

  return (
    <div className="mb-4 bg-slate-50 dark:bg-slate-950 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800/80 space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black text-slate-900 dark:text-slate-100">
            {progress.percentage}%
          </span>
          <span className="text-[11px] text-slate-500 dark:text-slate-400">
            ({progress.completed}/{progress.total} modules)
          </span>
        </div>
        {getStatusBadge(progress.percentage)}
      </div>

      <div className="h-2 w-full bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${
            progress.percentage === 100
              ? "bg-emerald-500"
              : progress.percentage > 0
              ? "bg-gradient-to-r from-emerald-500 to-teal-500"
              : "bg-slate-300 dark:bg-slate-700"
          }`}
          style={{ width: `${progress.percentage}%` }}
        />
      </div>

      {progress.percentage === 100 && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            generateCertificatePDF({
              studentName: user?.fullName || "Student",
              courseTitle,
              category,
              courseId,
            });
          }}
          className="w-full mt-2 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download Certificate (PDF)</span>
        </button>
      )}
    </div>
  );
};

const YourCourse = () => {
  const { data, isLoading } = useGetAllPurchaseCourse();
  const navigate = useNavigate();
  const [filter, setFilter] = useState("all"); // 'all' | 'in-progress' | 'completed'

  const navigateSinglePurchaseCourse = (id) => {
    navigate(id);
  };

  // Compute aggregate stats across enrolled courses
  const coursesStats = React.useMemo(() => {
    if (!data?.purchasedCourse?.length) return { avgProgress: 0, completedCount: 0, totalModulesDone: 0 };
    
    let totalPctSum = 0;
    let completedCount = 0;
    let totalModulesDone = 0;

    data.purchasedCourse.forEach((c) => {
      try {
        const saved = localStorage.getItem(`course_progress_${c._id}`);
        const completedIds = saved ? JSON.parse(saved) : [];
        const done = completedIds.length;
        const total = (Array.isArray(c.modules) ? c.modules.length : c.lessons) || 1;
        const pct = Math.min(Math.round((done / total) * 100), 100);
        
        totalPctSum += pct;
        totalModulesDone += done;
        if (pct === 100) completedCount++;
      } catch {
        // Fallback
      }
    });

    const avgProgress = Math.round(totalPctSum / data.purchasedCourse.length);
    return { avgProgress, completedCount, totalModulesDone };
  }, [data]);

  // Filter courses based on user selection
  const filteredCourses = React.useMemo(() => {
    if (!data?.purchasedCourse) return [];
    if (filter === "all") return data.purchasedCourse;

    return data.purchasedCourse.filter((c) => {
      try {
        const saved = localStorage.getItem(`course_progress_${c._id}`);
        const completedIds = saved ? JSON.parse(saved) : [];
        const total = (Array.isArray(c.modules) ? c.modules.length : c.lessons) || 1;
        const pct = Math.min(Math.round((completedIds.length / total) * 100), 100);
        
        if (filter === "completed") return pct === 100;
        if (filter === "in-progress") return pct < 100;
      } catch {
        return filter === "in-progress";
      }
      return true;
    });
  }, [data, filter]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 transition-colors duration-300">
        <div className="max-w-7xl mx-auto">
          <div className="h-12 w-64 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
              >
                <div className="h-48 bg-slate-200 dark:bg-slate-800 animate-pulse"></div>
                <div className="p-4 space-y-3">
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 rounded animate-pulse"></div>
                  <div className="h-4 bg-slate-100 dark:bg-slate-850 rounded animate-pulse"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-6 md:p-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Page Header & Summary Tracker */}
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-slate-100 tracking-tight mb-2">
            Your Learning Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg">
            Track your course completion percentages and keep progressing toward your goals
          </p>
        </div>

        {/* Global Progress Summary Bar */}
        {data?.purchasedCourse?.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xl dark:shadow-slate-950/30">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-center">
              {/* Overall Completion Progress */}
              <div className="lg:col-span-2 space-y-3 pr-0 lg:pr-6 border-b lg:border-b-0 lg:border-r border-slate-100 dark:border-slate-800 pb-6 lg:pb-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Overall Completion
                  </span>
                  <span className="text-2xl font-black text-emerald-600 dark:text-emerald-400">
                    {coursesStats.avgProgress}%
                  </span>
                </div>
                <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-700"
                    style={{ width: `${coursesStats.avgProgress}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Average progress across {data.purchasedCourse.length} enrolled {data.purchasedCourse.length === 1 ? 'course' : 'courses'}.
                </p>
              </div>

              {/* Stats KPI Cards */}
              <div className="lg:col-span-2 grid grid-cols-3 gap-4 text-center">
                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                  <p className="text-[11px] font-bold text-slate-400 uppercase">Enrolled</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-0.5">{data.purchasedCourse.length}</p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                  <p className="text-[11px] font-bold text-slate-400 uppercase">Modules Done</p>
                  <p className="text-2xl font-black text-teal-600 dark:text-teal-400 mt-0.5">{coursesStats.totalModulesDone}</p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                  <p className="text-[11px] font-bold text-slate-400 uppercase">Completed</p>
                  <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-0.5">{coursesStats.completedCount}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!data?.purchasedCourse?.length ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800/80 p-12 text-center shadow-lg dark:shadow-slate-950/20">
            <BookOpen className="w-20 h-20 text-slate-300 dark:text-slate-700 mx-auto mb-6 animate-bounce" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-3">
              No courses enrolled yet
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-8 max-w-md mx-auto">
              Start your learning journey today by exploring our extensive course catalog
            </p>
            <button
              onClick={() => navigate("/")}
              className="px-8 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 cursor-pointer"
            >
              Explore Courses
            </button>
          </div>
        ) : (
          <>
            {/* Filter Tabs Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                {["all", "in-progress", "completed"].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setFilter(tab)}
                    className={`px-4 py-2 text-xs font-bold rounded-xl transition-all capitalize cursor-pointer ${
                      filter === tab
                        ? "bg-emerald-600 text-white shadow-md"
                        : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800"
                    }`}
                  >
                    {tab === "all" ? "All Courses" : tab.replace("-", " ")}
                  </button>
                ))}
              </div>

              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Showing {filteredCourses.length} of {data.purchasedCourse.length} courses
              </p>
            </div>

            {/* Course Grid */}
            {filteredCourses.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">No courses match the selected filter</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredCourses.map((item, index) => (
                  <div
                    key={item._id || index}
                    onClick={() => navigateSinglePurchaseCourse(item._id)}
                    className="group bg-white dark:bg-slate-900 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 hover:shadow-xl dark:hover:shadow-slate-950/40 transition-all duration-300 cursor-pointer hover:-translate-y-1"
                  >
                    {/* Thumbnail */}
                    <div className="relative h-48 bg-slate-100 dark:bg-slate-950 overflow-hidden">
                      <img
                        className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                        src={item.thumbnail || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80"}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = `https://picsum.photos/seed/${encodeURIComponent(item.title || "course")}/800/600`;
                        }}
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-center justify-center">
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <div className="w-14 h-14 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center shadow-2xl">
                            <Play
                              className="w-6 h-6 text-emerald-600 ml-1"
                              fill="currentColor"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-5">
                      {/* Title */}
                      <h3 className="font-bold text-lg text-slate-900 dark:text-slate-100 mb-3 line-clamp-2 leading-snug group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                        {item.title}
                      </h3>

                      {/* Meta Info */}
                      <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mb-4">
                        <div className="flex items-center gap-1">
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>{(Array.isArray(item.modules) ? item.modules.length : item.lessons) || 1} modules</span>
                        </div>
                        {item.duration && (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            <span>{item.duration}</span>
                          </div>
                        )}
                      </div>

                      {/* Course Completion Tracker */}
                      <CourseCardProgress
                        courseId={item._id}
                        courseTitle={item.title}
                        category={item.category || "General"}
                        modulesCount={(Array.isArray(item.modules) ? item.modules.length : item.lessons) || 1}
                      />

                      {/* Action Button */}
                      <button className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all flex items-center justify-center gap-2 group-hover:shadow-md cursor-pointer">
                        Continue Learning
                        <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default YourCourse;

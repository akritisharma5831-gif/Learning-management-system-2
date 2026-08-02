import React, { useState, useEffect, useMemo } from "react";
import { useUserStore } from "@/Store/user.store";
import { useGetUserHook, useUpdateProfileHook } from "@/hooks/User.hook";
import { useGetAllPurchaseCourse } from "@/hooks/course.hook";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Navbar from "@/components/Navbar";
import {
  User,
  BookOpen,
  Award,
  Settings,
  Camera,
  CheckCircle2,
  Sparkles,
  Clock,
  Bell,
  Sun,
  Moon,
  ChevronRight,
  ShieldCheck,
  Lock,
  Trophy,
  Flame,
  Check,
  Zap,
  Download,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { useTheme } from "@/components/ThemeProvider";
import { generateCertificatePDF } from "@/utils/generateCertificate";

const UserProfile = () => {
  const { user: storedUser } = useUserStore();
  const { data: userProfileData, isLoading: isUserLoading } = useGetUserHook();
  const { data: purchasedData, isLoading: isCoursesLoading } = useGetAllPurchaseCourse();
  const { mutate: updateProfile, isPending: isUpdating } = useUpdateProfileHook();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const user = userProfileData || storedUser;

  // Active Profile Tab: 'courses' | 'badges' | 'settings'
  const [activeTab, setActiveTab] = useState("courses");

  // Form State for Settings
  const [fullName, setFullName] = useState("");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [learningGoal, setLearningGoal] = useState("30");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setTitle(user.title || "Avid Learner");
      setBio(user.bio || "");
      setLearningGoal(user.learningGoal ? String(user.learningGoal) : "30");
      setEmailNotifications(user.emailNotifications !== false);
      if (user.profilePhoto) {
        setPreviewImage(user.profilePhoto);
      }
    }
  }, [user]);

  // Compute course progress map and total modules done
  const enrolledCourses = purchasedData?.purchasedCourse || [];

  const { courseProgressList, totalModulesCompleted, completedCoursesCount, bestQuizPct } = useMemo(() => {
    let totalDone = 0;
    let completedCount = 0;
    let highestQuiz = 0;

    const list = enrolledCourses.map((course) => {
      let completedCountForCourse = 0;
      let modulesTotal = (Array.isArray(course.modules) ? course.modules.length : course.lessons) || 1;

      try {
        const savedProgress = localStorage.getItem(`course_progress_${course._id}`);
        if (savedProgress) {
          const completedIds = JSON.parse(savedProgress);
          completedCountForCourse = completedIds.length;
        }
      } catch {
        completedCountForCourse = 0;
      }

      totalDone += completedCountForCourse;
      const pct = Math.min(Math.round((completedCountForCourse / modulesTotal) * 100), 100);
      if (pct === 100) completedCount++;

      // Check stored quiz results for highest score
      try {
        if (course.modules?.length) {
          course.modules.forEach((mod) => {
            const qSaved = localStorage.getItem(`quiz_result_${mod._id || mod}`);
            if (qSaved) {
              const parsed = JSON.parse(qSaved);
              if (parsed.scorePct > highestQuiz) {
                highestQuiz = parsed.scorePct;
              }
            }
          });
        }
      } catch {
        // Safe fallback
      }

      return {
        ...course,
        completedModules: completedCountForCourse,
        totalModules: modulesTotal,
        progressPct: pct,
      };
    });

    return {
      courseProgressList: list,
      totalModulesCompleted: totalDone,
      completedCoursesCount: completedCount,
      bestQuizPct: highestQuiz,
    };
  }, [enrolledCourses]);

  // Dynamic Badges Engine
  const badgesList = useMemo(() => {
    const coursesCount = enrolledCourses.length;

    return [
      {
        id: "curious_scholar",
        title: "Curious Scholar",
        description: "Enrolled in your first course on EduSmart",
        icon: BookOpen,
        color: "from-blue-500 to-indigo-600",
        earned: coursesCount >= 1,
        progress: `${Math.min(coursesCount, 1)}/1 Course`,
      },
      {
        id: "multi_skill",
        title: "Multi-Skill Explorer",
        description: "Enrolled in 3 or more specialized courses",
        icon: Zap,
        color: "from-amber-500 to-orange-600",
        earned: coursesCount >= 3,
        progress: `${coursesCount}/3 Courses`,
      },
      {
        id: "module_pioneer",
        title: "Module Pioneer",
        description: "Completed your first interactive lesson module",
        icon: CheckCircle2,
        color: "from-emerald-500 to-teal-600",
        earned: totalModulesCompleted >= 1,
        progress: `${totalModulesCompleted}/1 Module`,
      },
      {
        id: "relentless_learner",
        title: "Relentless Learner",
        description: "Completed 5 or more lesson modules",
        icon: Flame,
        color: "from-rose-500 to-red-600",
        earned: totalModulesCompleted >= 5,
        progress: `${totalModulesCompleted}/5 Modules`,
      },
      {
        id: "quiz_ace",
        title: "Quiz Champion",
        description: "Scored 80% or higher on an automated quiz",
        icon: Trophy,
        color: "from-purple-500 to-violet-600",
        earned: bestQuizPct >= 80,
        progress: bestQuizPct > 0 ? `Best: ${bestQuizPct}%` : "No quiz taken",
      },
      {
        id: "mastery_achieved",
        title: "Mastery Achieved",
        description: "100% completed a full course curriculum",
        icon: Award,
        color: "from-yellow-400 to-amber-600",
        earned: completedCoursesCount >= 1,
        progress: `${completedCoursesCount}/1 Course Completed`,
      },
    ];
  }, [enrolledCourses.length, totalModulesCompleted, completedCoursesCount, bestQuizPct]);

  const earnedBadgesCount = badgesList.filter((b) => b.earned).length;

  // File Upload Handler for Profile Photo
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("Image file size should be less than 5MB");
        return;
      }
      setSelectedFile(file);
      setPreviewImage(URL.createObjectURL(file));
    }
  };

  // Submit Settings Form
  const handleSaveSettings = (e) => {
    e.preventDefault();

    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("title", title);
    formData.append("bio", bio);
    formData.append("learningGoal", learningGoal);
    formData.append("emailNotifications", emailNotifications);

    if (selectedFile) {
      formData.append("profilePhoto", selectedFile);
    }

    updateProfile(formData);
  };

  if (isUserLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <Spinner className="w-10 h-10 text-emerald-600 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-500">Loading user profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Profile Header Hero Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 opacity-90"></div>

          <div className="relative z-10 pt-10 flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
            <div className="flex flex-col md:flex-row items-center md:items-end gap-6 text-center md:text-left">
              <div className="relative group">
                <Avatar className="w-28 h-28 md:w-32 md:h-32 ring-4 ring-white dark:ring-slate-900 shadow-2xl bg-white">
                  <AvatarImage src={previewImage || user?.profilePhoto} className="object-cover" />
                  <AvatarFallback className="text-3xl font-black bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                    {user?.fullName ? user.fullName.slice(0, 2).toUpperCase() : "US"}
                  </AvatarFallback>
                </Avatar>

                <label
                  htmlFor="header-avatar-upload"
                  className="absolute bottom-1 right-1 p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-full shadow-lg cursor-pointer transition-all"
                  title="Update profile photo"
                >
                  <Camera className="w-4 h-4" />
                  <input
                    id="header-avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap">
                  <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-slate-50">
                    {user?.fullName || "Student Name"}
                  </h1>
                  <span className="px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800 rounded-full flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Verified Student
                  </span>
                </div>

                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
                  {title || user?.title || "Avid Learner"}
                </p>

                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-lg">
                  {bio || user?.bio || "Passionate student scaling software engineering skills on EduSmart."}
                </p>
              </div>
            </div>

            {/* Quick Metrics Bar */}
            <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 w-full md:w-auto justify-around">
              <div className="text-center px-2">
                <span className="block text-2xl font-black text-slate-900 dark:text-slate-100">
                  {enrolledCourses.length}
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">Courses</span>
              </div>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-800"></div>
              <div className="text-center px-2">
                <span className="block text-2xl font-black text-emerald-600 dark:text-emerald-400">
                  {earnedBadgesCount}
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">Badges</span>
              </div>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-800"></div>
              <div className="text-center px-2">
                <span className="block text-2xl font-black text-slate-900 dark:text-slate-100">
                  {totalModulesCompleted}
                </span>
                <span className="text-[10px] font-bold uppercase text-slate-400">Modules</span>
              </div>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto">
            {[
              { id: "courses", label: "Enrolled Courses", icon: BookOpen, count: enrolledCourses.length },
              { id: "badges", label: "Earned Badges", icon: Award, count: `${earnedBadgesCount}/${badgesList.length}` },
              { id: "settings", label: "Personal Settings", icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-5 py-2.5 rounded-2xl font-bold text-xs transition-all flex items-center gap-2.5 whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "bg-emerald-600 text-white shadow-md shadow-emerald-950/10"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                        isActive
                          ? "bg-emerald-700 text-white"
                          : "bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Enrolled Courses */}
        {activeTab === "courses" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">Your Enrolled Curriculum</h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Track progress, review modules, and complete assessments for your active courses.
                </p>
              </div>
              <button
                onClick={() => navigate("/")}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
              >
                <span>Browse More Courses</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {isCoursesLoading ? (
              <div className="py-16 text-center">
                <Spinner className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <p className="text-xs text-slate-500">Loading enrolled courses...</p>
              </div>
            ) : courseProgressList.length === 0 ? (
              <div className="py-16 text-center bg-white dark:bg-slate-900 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
                <BookOpen className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">No Courses Enrolled Yet</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto mb-6">
                  Explore our comprehensive course catalog and enroll in software engineering and technical programs.
                </p>
                <button
                  onClick={() => navigate("/")}
                  className="px-6 py-3 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer hover:bg-emerald-500 transition"
                >
                  Explore Course Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courseProgressList.map((course) => (
                  <div
                    key={course._id}
                    className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between group"
                  >
                    <div>
                      {/* Course Cover Image */}
                      <div className="h-40 w-full relative overflow-hidden bg-slate-100 dark:bg-slate-800">
                        <img
                          src={course.image || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&auto=format&fit=crop"}
                          alt={course.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <span className="absolute top-3 left-3 px-3 py-1 bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-black uppercase tracking-wider rounded-xl">
                          {course.category || "General"}
                        </span>
                        <span className="absolute bottom-3 right-3 px-2.5 py-1 bg-emerald-600 text-white text-[10px] font-black rounded-lg">
                          {course.progressPct}% Done
                        </span>
                      </div>

                      {/* Course Info */}
                      <div className="p-5 space-y-3">
                        <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                          {course.title}
                        </h3>

                        {/* Progress Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs text-slate-500 dark:text-slate-400 font-semibold">
                            <span>Progress</span>
                            <span>
                              {course.completedModules} / {course.totalModules} modules
                            </span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 rounded-full transition-all duration-500"
                              style={{ width: `${course.progressPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-5 pt-0 space-y-2">
                      {course.progressPct === 100 && (
                        <button
                          onClick={() =>
                            generateCertificatePDF({
                              studentName: user?.fullName || "Student",
                              courseTitle: course.title,
                              category: course.category || "Technology & Development",
                              courseId: course._id,
                            })
                          }
                          className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
                        >
                          <Download className="w-4 h-4" />
                          <span>Download Certificate (PDF)</span>
                        </button>
                      )}

                      <button
                        onClick={() => navigate(`/YourCourse/${course._id}`)}
                        className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                      >
                        <BookOpen className="w-4 h-4" />
                        <span>{course.progressPct > 0 ? "Review Curriculum" : "Start Course"}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Earned Badges & Gamification */}
        {activeTab === "badges" && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-slate-900 to-slate-950 text-white p-6 md:p-8 rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 text-amber-400 text-xs font-black uppercase tracking-wider mb-1">
                  <Sparkles className="w-4 h-4" /> Gamified Accomplishments
                </div>
                <h2 className="text-2xl font-black">Student Achievements Showcase</h2>
                <p className="text-xs text-slate-400 mt-1 max-w-md">
                  Earn badges automatically as you complete course lessons, pass module quizzes with automated scoring, and master skills.
                </p>
              </div>

              <div className="flex items-center gap-4 bg-slate-800/80 p-4 rounded-2xl border border-slate-700/80">
                <Trophy className="w-10 h-10 text-amber-400 flex-shrink-0 animate-bounce" />
                <div>
                  <span className="block text-2xl font-black text-white">{earnedBadgesCount} / {badgesList.length}</span>
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Badges Unlocked</span>
                </div>
              </div>
            </div>

            {/* Badges Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {badgesList.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div
                    key={badge.id}
                    className={`p-6 rounded-3xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between ${
                      badge.earned
                        ? "bg-white dark:bg-slate-900 border-emerald-300/80 dark:border-emerald-800/80 shadow-lg hover:shadow-2xl hover:-translate-y-1"
                        : "bg-slate-100/70 dark:bg-slate-950 border-slate-200 dark:border-slate-800/60 opacity-80"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div
                          className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${badge.color} text-white flex items-center justify-center shadow-md ${
                            !badge.earned && "grayscale opacity-50"
                          }`}
                        >
                          <Icon className="w-7 h-7" />
                        </div>

                        {badge.earned ? (
                          <span className="px-3 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-extrabold text-[10px] uppercase rounded-full border border-emerald-300 dark:border-emerald-800 flex items-center gap-1">
                            <Check className="w-3 h-3" /> Unlocked
                          </span>
                        ) : (
                          <span className="px-3 py-1 bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400 font-extrabold text-[10px] uppercase rounded-full flex items-center gap-1">
                            <Lock className="w-3 h-3" /> Locked
                          </span>
                        )}
                      </div>

                      <h3 className="font-bold text-base text-slate-900 dark:text-slate-100">{badge.title}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{badge.description}</p>
                    </div>

                    <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
                      <span>Requirement:</span>
                      <span className={badge.earned ? "text-emerald-600 dark:text-emerald-400 font-bold" : "text-slate-400"}>
                        {badge.progress}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Personal Settings */}
        {activeTab === "settings" && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 md:p-8 shadow-xl max-w-4xl mx-auto space-y-8">
            <div>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100">Personal & Account Settings</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Update your public student profile details, preferences, and notification options.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-6">
              {/* Profile Photo Upload */}
              <div className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-center gap-6">
                <Avatar className="w-20 h-20 ring-2 ring-slate-200 dark:ring-slate-800">
                  <AvatarImage src={previewImage || user?.profilePhoto} className="object-cover" />
                  <AvatarFallback className="text-xl font-black bg-emerald-100 text-emerald-700">
                    {fullName ? fullName.slice(0, 2).toUpperCase() : "US"}
                  </AvatarFallback>
                </Avatar>

                <div className="space-y-1 text-center sm:text-left flex-1">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">Profile Picture</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    JPG, PNG or GIF up to 5MB.
                  </p>
                  <label
                    htmlFor="settings-avatar-upload"
                    className="inline-block mt-2 px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl cursor-pointer transition"
                  >
                    Upload New Image
                    <input
                      id="settings-avatar-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Full Name & Title */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="John Doe"
                    className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                    Title / Headline
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Full-Stack Developer Student"
                    className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              {/* Email (Read Only) & Bio */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                  Email Address (Verified)
                </label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="w-full px-4 py-3 text-sm bg-slate-100 dark:bg-slate-950/50 border border-slate-200 dark:border-slate-800/80 rounded-xl text-slate-500 dark:text-slate-400 cursor-not-allowed"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                  Bio / Statement
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Share your learning interests, tech stack goals, and aspirations..."
                  className="w-full px-4 py-3 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Preferences Divider */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wider">
                  Learning Preferences
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {/* Daily Goal */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-emerald-600" /> Daily Target Learning Time
                    </label>
                    <select
                      value={learningGoal}
                      onChange={(e) => setLearningGoal(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="15">15 mins / day (Casual Learner)</option>
                      <option value="30">30 mins / day (Regular Target)</option>
                      <option value="60">60 mins / day (Intense Bootcamp)</option>
                      <option value="120">120 mins / day (Full-Time Immersion)</option>
                    </select>
                  </div>

                  {/* Theme Selector */}
                  <div>
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                      {theme === "dark" ? <Moon className="w-4 h-4 text-emerald-400" /> : <Sun className="w-4 h-4 text-amber-500" />} Interface Theme
                    </label>
                    <select
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                      className="w-full px-4 py-3 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="light">Light Mode</option>
                      <option value="dark">Dark Mode</option>
                      <option value="system">System Default</option>
                    </select>
                  </div>
                </div>

                {/* Email Notifications Toggle */}
                <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-slate-500" />
                    <div>
                      <p className="font-bold text-xs text-slate-900 dark:text-slate-100">Course & Assessment Reminders</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">Receive email alerts for module quizzes and updates</p>
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={emailNotifications}
                    onChange={(e) => setEmailNotifications(e.target.checked)}
                    className="w-5 h-5 text-emerald-600 focus:ring-emerald-500 rounded-md cursor-pointer"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isUpdating}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isUpdating ? <Spinner className="w-5 h-5" /> : <CheckCircle2 className="w-5 h-5" />}
                <span>Save Profile Changes</span>
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};

export default UserProfile;

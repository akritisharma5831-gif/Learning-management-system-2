import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Trophy, Award, Sparkles, Check, CheckCircle2, BookmarkCheck, RefreshCw, Download } from "lucide-react";
import { generateCertificatePDF, triggerConfetti } from "@/utils/generateCertificate";
import { useUserStore } from "@/Store/user.store";

const CourseProgressBar = ({
  courseId,
  courseTitle = "Course Mastery",
  category = "Software Engineering",
  modules = [],
  completedModuleIds = [],
  onToggleComplete,
  onResetProgress,
}) => {
  const { user } = useUserStore();
  const total = modules.length;
  const completedCount = completedModuleIds.length;
  const percentage = total > 0 ? Math.round((completedCount / total) * 100) : 0;

  // Fire celebratory confetti when student reaches 100%
  useEffect(() => {
    if (percentage === 100 && total > 0) {
      triggerConfetti();
    }
  }, [percentage, total]);

  const handleDownloadCertificate = () => {
    generateCertificatePDF({
      studentName: user?.fullName || "Student",
      courseTitle,
      category,
      courseId,
    });
  };

  // Counter effect state
  const [displayPercentage, setDisplayPercentage] = useState(0);

  useEffect(() => {
    // Smooth increment counter effect
    const animationDuration = 800; // ms
    const stepTime = Math.max(Math.floor(animationDuration / Math.abs((percentage || 1) - displayPercentage)), 15);
    
    if (displayPercentage === percentage) return;

    const timer = setInterval(() => {
      setDisplayPercentage((prev) => {
        if (prev < percentage) {
          return Math.min(prev + 1, percentage);
        } else {
          return Math.max(prev - 1, percentage);
        }
      });
    }, stepTime);

    return () => clearInterval(timer);
  }, [percentage, displayPercentage]);

  // Dynamic milestone messages
  const getMilestoneInfo = () => {
    if (percentage === 0) return { label: "Fresh Start", desc: "Begin your learning journey by finishing Module 1!" };
    if (percentage < 25) return { label: "First Steps", desc: "Off to a solid start! Keep momentum going!" };
    if (percentage < 50) return { label: "Curious Learner", desc: "You're building a strong foundation!" };
    if (percentage < 75) return { label: "Mastery Pathway", desc: "Over halfway there! Elite understanding is near!" };
    if (percentage < 100) return { label: "Final Stretch", desc: "Just a few topics away from full mastery!" };
    return { label: "Elite Graduate", desc: "100% Complete! You've mastered the entire curriculum!" };
  };

  const milestone = getMilestoneInfo();

  // Floating celebration particles for 100% completion
  const particles = Array.from({ length: 24 }).map((_, i) => ({
    id: i,
    x: Math.random() * 400 - 200,
    y: Math.random() * -300 - 100,
    size: Math.random() * 12 + 6,
    delay: Math.random() * 0.4,
    color: ["#10b981", "#34d399", "#f59e0b", "#6366f1", "#3b82f6"][i % 5],
  }));

  return (
    <div className="bg-slate-50/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 mb-6 transition-all relative overflow-hidden">
      {/* Accent subtle background elements */}
      <div className="absolute -right-16 -top-16 w-32 h-32 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

      {/* Title & Counter */}
      <div className="flex items-center justify-between gap-4 mb-4">
        <div>
          <span className="text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5" />
            <span>Course Progress</span>
          </span>
          <h3 className="text-lg font-black text-slate-800 dark:text-slate-100 tracking-tight mt-1">
            {milestone.label}
          </h3>
        </div>

        {/* Dynamic Percentage Display */}
        <div className="flex items-baseline gap-1 text-emerald-600 dark:text-emerald-400">
          <motion.span
            key={percentage}
            initial={{ scale: 0.8, opacity: 0.5 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-3xl font-black tracking-tighter"
          >
            {displayPercentage}
          </motion.span>
          <span className="text-base font-bold">%</span>
        </div>
      </div>

      {/* Progress Track Container */}
      <div className="relative h-4 bg-slate-200/80 dark:bg-slate-800 rounded-full overflow-hidden mb-3">
        {/* Animated Fill */}
        <motion.div
          className="absolute left-0 top-0 h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
        
        {/* Glow Sparkle bar highlight */}
        {percentage > 0 && percentage < 100 && (
          <motion.div
            className="absolute top-0 h-full w-8 bg-white/30 skew-x-12 blur-[1px]"
            animate={{
              left: ["-10%", "110%"],
            }}
            transition={{
              repeat: Infinity,
              duration: 3,
              ease: "easeInOut",
            }}
          />
        )}
      </div>

      {/* Progress Meta Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        <p className="italic">
          {milestone.desc}
        </p>
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span className="font-bold text-slate-700 dark:text-slate-300">
            {completedCount} of {total} Modules Completed
          </span>
          {completedCount > 0 && onResetProgress && (
            <button
              onClick={onResetProgress}
              title="Reset progress"
              className="p-1 hover:text-red-500 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-md transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Milestone ticks */}
      <div className="flex justify-between px-1 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/50">
        {[25, 50, 75, 100].map((tick) => {
          const isReached = percentage >= tick;
          return (
            <div key={tick} className="flex flex-col items-center gap-1">
              <motion.div
                animate={{
                  scale: isReached ? [1, 1.15, 1] : 1,
                  backgroundColor: isReached ? "rgb(16, 185, 129)" : "rgb(226, 232, 240)",
                }}
                className={`w-4 h-4 rounded-full flex items-center justify-center border-2 ${
                  isReached
                    ? "border-emerald-500 bg-emerald-500 text-white"
                    : "border-slate-300 dark:border-slate-700 bg-slate-200 dark:bg-slate-800"
                }`}
              >
                {isReached && <Check className="w-2.5 h-2.5 stroke-[4]" />}
              </motion.div>
              <span className={`text-[10px] font-black uppercase tracking-wider ${
                isReached ? "text-emerald-600 dark:text-emerald-400" : "text-slate-400 dark:text-slate-600"
              }`}>
                {tick}%
              </span>
            </div>
          );
        })}
      </div>

      {/* Full Completion Celebration Overlay / Drawer */}
      <AnimatePresence>
        {percentage === 100 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ type: "spring", stiffness: 100, damping: 15 }}
            className="mt-5 p-5 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-2xl relative overflow-hidden shadow-lg shadow-emerald-500/20"
          >
            {/* Absolute Particle Sparkles */}
            {particles.map((p) => (
              <motion.div
                key={p.id}
                initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                animate={{
                  x: p.x,
                  y: p.y,
                  scale: [0, 1.2, 0.8, 0],
                  opacity: [1, 1, 0.8, 0],
                }}
                transition={{
                  duration: 2.5,
                  delay: p.delay,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                style={{
                  position: "absolute",
                  left: "50%",
                  bottom: "10%",
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  borderRadius: "50%",
                  pointerEvents: "none",
                  zIndex: 1,
                }}
              />
            ))}

            <div className="relative z-10 text-center flex flex-col items-center gap-3">
              <motion.div
                animate={{
                  rotate: [0, -10, 10, -10, 10, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{
                  repeat: Infinity,
                  repeatDelay: 3,
                  duration: 1,
                }}
                className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center shadow-inner"
              >
                <Trophy className="w-8 h-8 text-amber-300" />
              </motion.div>

              <div>
                <h4 className="text-xl font-black tracking-tight">Congratulations, Graduate!</h4>
                <p className="text-emerald-50 text-xs mt-1 max-w-md font-medium leading-relaxed">
                  You have successfully completed every single milestone and module in this curriculum. You are now armed with elite knowledge!
                </p>
              </div>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleDownloadCertificate}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-emerald-800 hover:bg-emerald-50 font-black text-xs uppercase tracking-wider rounded-xl transition shadow-lg cursor-pointer mt-1 border border-emerald-100"
              >
                <Download className="w-4 h-4 text-emerald-600" />
                <span>Download Official Certificate (PDF)</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CourseProgressBar;

import React, { useState, useEffect, useRef } from "react";
import { Search, X, BookOpen, Video, ArrowRight, Layers, Tag, Sparkles } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useGetCourseHook } from "@/hooks/course.hook";

const CATEGORIES = [
  { label: "All", value: "" },
  { label: "Web Dev", value: "Web" },
  { label: "AI & LLM", value: "AI" },
  { label: "UI/UX", value: "Design" },
  { label: "React", value: "React" },
];

const HeaderSearch = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Combine search term and category filter
  const query = selectedCategory ? `${selectedCategory} ${searchTerm}`.trim() : searchTerm;
  const { data, isLoading } = useGetCourseHook(query);

  const courses = data?.courses || [];

  // Extract matching modules across courses
  const matchingModules = [];
  courses.forEach((course) => {
    if (Array.isArray(course.modules)) {
      course.modules.forEach((mod) => {
        if (
          !searchTerm ||
          mod.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          course.title?.toLowerCase().includes(searchTerm.toLowerCase())
        ) {
          matchingModules.push({
            ...mod,
            courseTitle: course.title,
            courseId: course._id,
          });
        }
      });
    }
  });

  // Handle outside click to close dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Keyboard shortcut Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleSearchSubmit = (e) => {
    e?.preventDefault();
    if (query.trim()) {
      setIsOpen(false);
      navigate(`/?search=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleSelectCourse = (courseId) => {
    setIsOpen(false);
    navigate(`/singleCourse/${courseId}`);
  };

  const handleSelectModule = (courseId) => {
    setIsOpen(false);
    navigate(`/singleCourse/${courseId}`);
  };

  const clearSearch = () => {
    setSearchTerm("");
    setSelectedCategory("");
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md lg:max-w-lg mx-2 lg:mx-6">
      {/* Search Input Box */}
      <form onSubmit={handleSearchSubmit} className="relative flex items-center">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500 pointer-events-none" />

        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setIsOpen(true);
          }}
          placeholder="Filter courses or modules by title, category..."
          className="w-full pl-10 pr-20 py-2.5 bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 
            rounded-full text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500
            focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500/60 transition-all shadow-inner"
        />

        <div className="absolute right-3 flex items-center gap-1.5">
          {searchTerm && (
            <button
              type="button"
              onClick={clearSearch}
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          <kbd className="hidden sm:inline-flex items-center gap-0.5 px-2 py-0.5 text-[10px] font-semibold text-slate-400 dark:text-slate-500 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md shadow-xs pointer-events-none">
            <span className="text-[9px]">⌘</span>K
          </kbd>
        </div>
      </form>

      {/* Floating Search Results Overlay Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-150 max-h-[75vh] flex flex-col">
          {/* Quick Category Filter Pills */}
          <div className="p-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <Tag className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 ml-1 flex-shrink-0" />
            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 mr-1 flex-shrink-0">
              Category:
            </span>
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.value === selectedCategory ? "" : cat.value);
                  setIsOpen(true);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-full transition-all flex-shrink-0 ${
                  selectedCategory === cat.value
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "bg-slate-200/60 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300/60 dark:hover:bg-slate-700"
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Search Content Body */}
          <div className="overflow-y-auto p-3 space-y-4">
            {isLoading ? (
              <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400 flex items-center justify-center gap-2">
                <Sparkles className="w-4 h-4 animate-spin text-emerald-500" />
                <span>Searching courses & modules...</span>
              </div>
            ) : courses.length === 0 ? (
              <div className="py-8 text-center">
                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No matching results</p>
                <p className="text-xs text-slate-400 mt-1">Try searching for keywords like "React", "AI", or "Module"</p>
              </div>
            ) : (
              <>
                {/* Courses Section */}
                <div>
                  <div className="flex items-center justify-between mb-2 px-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-emerald-500" /> Courses ({courses.length})
                    </span>
                  </div>

                  <div className="space-y-1">
                    {courses.slice(0, 4).map((course) => (
                      <div
                        key={course._id}
                        onClick={() => handleSelectCourse(course._id)}
                        className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer transition group"
                      >
                        <img
                          src={course.thumbnail || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=120"}
                          alt={course.title}
                          className="w-11 h-11 object-cover rounded-lg flex-shrink-0 border border-slate-200 dark:border-slate-700"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                            {course.title}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {course.description || "Course details & materials"}
                          </p>
                        </div>
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2 py-1 rounded-md">
                          ${course.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Modules Section */}
                {matchingModules.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between mb-2 px-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
                        <Video className="w-3.5 h-3.5 text-teal-500" /> Modules ({matchingModules.length})
                      </span>
                    </div>

                    <div className="space-y-1">
                      {matchingModules.slice(0, 4).map((mod, idx) => (
                        <div
                          key={mod._id || idx}
                          onClick={() => handleSelectModule(mod.courseId)}
                          className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer transition group"
                        >
                          <div className="w-8 h-8 rounded-lg bg-teal-100 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 flex items-center justify-center flex-shrink-0">
                            <Layers className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-xs text-slate-900 dark:text-slate-100 truncate group-hover:text-teal-600 dark:group-hover:text-teal-400">
                              {mod.title}
                            </p>
                            <p className="text-[11px] text-slate-400 truncate">Course: {mod.courseTitle}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Footer View All Button */}
          {query.trim() && (
            <div className="p-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-center">
              <button
                type="button"
                onClick={handleSearchSubmit}
                className="w-full py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-2 transition shadow-xs"
              >
                <span>View all results for "{query}"</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default HeaderSearch;

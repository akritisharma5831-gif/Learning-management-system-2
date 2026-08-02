import { useGetCourseHook } from "@/hooks/course.hook";
import React from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, Clock, Users, Star } from "lucide-react";

const CourseSection = ({ ActiveSearch }) => {
  const { data, error, isLoading } = useGetCourseHook(ActiveSearch);
  const navigate = useNavigate();

  console.log(data);
  const navigateSinglecourse = (id) => {
    navigate(`/singleCourse/${id}`);
  };

  if (isLoading) {
    return (
      <div className="py-20 px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-slate-200 h-64 rounded-2xl p-6">
                <div className="bg-slate-300 h-48 rounded-xl mb-4"></div>
                <div className="h-6 bg-slate-300 rounded-full mb-3"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-slate-300 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-300 rounded w-1/2"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="py-20 px-6 bg-slate-50 dark:bg-zinc-950 transition-colors duration-300">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {data?.courses?.map((item) => (
            <div
              key={item._id}
              onClick={() => navigateSinglecourse(item._id)}
              className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:shadow-xl 
                        hover:-translate-y-2 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer transition-all 
                        duration-300 overflow-hidden max-w-sm mx-auto"
            >
              {/* Thumbnail */}
              <div className="relative mb-6">
                <img
                  src={item.thumbnail || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80"}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.src = `https://picsum.photos/seed/${encodeURIComponent(item.title || "course")}/800/600`;
                  }}
                  className="w-full h-48 object-cover rounded-xl group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-lg">
                  <Star className="w-4 h-4 text-yellow-500 fill-current inline mr-1" />
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {item.rating || "4.8"}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div>
                <h3 className="font-bold text-xl text-slate-900 dark:text-slate-100 leading-tight mb-3 line-clamp-2 group-hover:text-slate-700 dark:group-hover:text-slate-300">
                  {item.title}
                </h3>

                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Users className="w-4 h-4" />
                    <span>{item.enrolled || "1.2k"} students</span>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                    <Clock className="w-4 h-4" />
                    <span>{item.duration || "12 hours"}</span>
                  </div>

                  {ActiveSearch && (
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-100 dark:bg-blue-950/50 text-blue-800 dark:text-blue-300 rounded-full text-xs font-medium">
                      <span>🔍 {ActiveSearch}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-200 dark:border-slate-800">
                  <button className="px-4 py-2 bg-slate-900 dark:bg-emerald-600 hover:bg-slate-800 dark:hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl transition-colors group-hover:scale-105">
                    View Course
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {data?.courses?.length === 0 && !isLoading && (
          <div className="text-center py-32">
            <BookOpen className="w-24 h-24 text-slate-400 mx-auto mb-8" />
            <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-2">
              No courses found
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-md mx-auto text-lg">
              Try adjusting your search or explore our popular courses below
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseSection;

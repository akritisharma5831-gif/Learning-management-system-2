import { useGetPurchaseCourse } from "@/hooks/course.hook";
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useModuleStores } from "@/Store/module.store";
import { useGetComment } from "@/hooks/module.hook";
import { useForm } from "react-hook-form";
import { useCreateComment } from "@/hooks/comment.hook";
import { useCheckQuiz, useCreateQuiz } from "@/hooks/quiz.hook";
import { MessageCircle, Send, PlayCircle, FileQuestion, Check, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import CourseProgressBar from "@/components/CourseProgressBar";

const SinglePurchasedCourse = () => {
  const { register, handleSubmit, reset } = useForm();
  const navigate = useNavigate();

  const { setModule, module } = useModuleStores();
  const { id } = useParams();
  const { data } = useGetPurchaseCourse(id);

  const [completedModuleIds, setCompletedModuleIds] = useState(() => {
    try {
      const saved = localStorage.getItem(`course_progress_${id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (id) {
      localStorage.setItem(`course_progress_${id}`, JSON.stringify(completedModuleIds));
    }
  }, [completedModuleIds, id]);

  const handleToggleComplete = (moduleId) => {
    setCompletedModuleIds((prev) => {
      const isCompleted = prev.includes(moduleId);
      if (isCompleted) {
        toast.info("Module marked as incomplete");
        return prev.filter((mid) => mid !== moduleId);
      } else {
        toast.success("Module marked as complete! 🎉");
        return [...prev, moduleId];
      }
    });
  };

  const handleResetProgress = () => {
    setCompletedModuleIds([]);
    toast.info("Course progress reset");
  };

  const { data: getCommentsData } = useGetComment(module?._id);
  const { data: CheckQuiz } = useCheckQuiz(module?._id);

  const getQuizHandler = (quizId) => {
    navigate(`/quiz/${quizId}`);
  };

  const { mutate: createQuiz } = useCreateQuiz();
  const createQuizHandler = (moduleData) => {
    createQuiz(
      {
        moduleId: moduleData._id,
        content: moduleData.title,
      },
      {
        onSuccess: () => toast.success("Quiz created successfully!"),
      },
    );
  };

  const videoHandler = (moduleData) => {
    setModule(moduleData);
  };

  const { mutate } = useCreateComment();
  const commentHandler = (data) => {
    mutate(
      {
        id: module?._id,
        payload: data,
      },
      {
        onSuccess: () => {
          reset();
          toast.success("Comment posted!");
        },
      },
    );
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      {/* Left - Video & Comments */}
      <div className="w-1/2 flex flex-col border-r border-slate-200 dark:border-slate-800/80">
        {/* Video Player */}
        <div className="h-[50%] bg-black flex items-center justify-center relative">
          {module?.video ? (
            <video
              className="h-full w-full object-contain"
              src={module.video}
              controls
              autoPlay
            />
          ) : (
            <div className="text-center text-slate-400 p-6">
              <PlayCircle className="w-16 h-16 mx-auto mb-4 opacity-40 text-emerald-500 animate-pulse" />
              <p className="text-lg font-bold text-slate-200">Ready to learn?</p>
              <p className="text-sm text-slate-400 mt-1">Select a module from the sidebar to begin</p>
            </div>
          )}
        </div>

        {/* Comments Section */}
        <div className="flex-1 bg-white dark:bg-slate-900 flex flex-col transition-colors duration-300">
          {/* Comments Header */}
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Discussion</h2>
              <span className="text-xs px-2.5 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-full font-semibold">
                {getCommentsData?.length || 0}
              </span>
            </div>
          </div>

          {/* Comments List */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4 bg-slate-50/50 dark:bg-slate-950/40">
            {getCommentsData?.length ? (
              getCommentsData.map((item, index) => (
                <div
                  key={item._id || index}
                  className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-100 dark:border-slate-800/60 shadow-sm transition-all duration-200"
                >
                  <p className="text-slate-900 dark:text-slate-100 text-sm leading-relaxed font-medium">
                    {item.comment}
                  </p>
                  <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/40">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      {item.user?.name || "Student"}
                    </span>
                    <span className="text-xs text-slate-400 dark:text-slate-600">•</span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric'
                      })}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center h-full">
                <MessageCircle className="w-12 h-12 text-slate-300 dark:text-slate-700 mb-3" />
                <p className="text-slate-500 dark:text-slate-400 font-semibold">No discussions yet</p>
                <p className="text-xs text-slate-400 dark:text-slate-500 max-w-xs mt-1">
                  Have a question or insight? Share your thoughts below!
                </p>
              </div>
            )}
          </div>

          {/* Comment Form */}
          <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <form
              onSubmit={handleSubmit(commentHandler)}
              className="flex gap-3"
            >
              <input
                type="text"
                placeholder={module?._id ? "Share your thoughts or ask a question..." : "Select a module to join discussion"}
                disabled={!module?._id}
                className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 rounded-xl border border-slate-200 dark:border-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all placeholder-slate-400 dark:placeholder-slate-600"
                {...register("comment", { required: true })}
              />
              <button
                type="submit"
                disabled={!module?._id}
                className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl transition-all flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Right - Modules */}
      <div className="w-1/2 bg-white dark:bg-slate-900 overflow-y-auto transition-colors duration-300">
        <div className="p-8">
          <div className="mb-6">
            <span className="text-xs font-black uppercase tracking-widest text-emerald-600 dark:text-emerald-400">Syllabus</span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight mt-1">
              Course Content
            </h2>
          </div>

          <CourseProgressBar
            courseId={id}
            courseTitle={data?.title || "Course Curriculum"}
            category={data?.category || "Specialized Engineering"}
            modules={data?.modules || []}
            completedModuleIds={completedModuleIds}
            onToggleComplete={handleToggleComplete}
            onResetProgress={handleResetProgress}
          />

          <div className="space-y-3">
            {data?.modules?.map((item, index) => {
              const isSelected = module?._id === item._id;
              const isCompleted = completedModuleIds.includes(item._id);
              return (
                <Accordion key={item._id || index} type="single" collapsible>
                  <AccordionItem
                    value={`item-${index}`}
                    className={`border rounded-xl overflow-hidden transition-all duration-200 ${
                      isSelected
                        ? "border-emerald-500 dark:border-emerald-500 shadow-md bg-slate-50/40 dark:bg-slate-950/10"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900"
                    }`}
                  >
                    <AccordionTrigger
                      onClick={() => videoHandler(item)}
                      className="px-5 py-4 hover:bg-slate-50 dark:hover:bg-slate-850/50 text-left transition-all cursor-pointer [&[data-state=open]]:border-b [&[data-state=open]]:border-slate-100 dark:[&[data-state=open]]:border-slate-800"
                    >
                      <div className="flex items-center justify-between w-full pr-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold transition-colors ${
                            isSelected
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                          }`}>
                            {index + 1}
                          </div>
                          <span className={`font-semibold transition-colors ${
                            isSelected ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-slate-100"
                          }`}>
                            {item.title}
                          </span>
                        </div>

                        {/* Complete Status Indicator Button */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleToggleComplete(item._id);
                          }}
                          className={`p-1 rounded-lg transition-all border cursor-pointer ${
                            isCompleted
                              ? "bg-emerald-500/15 border-emerald-500 text-emerald-600 dark:text-emerald-400"
                              : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-400 hover:text-emerald-500 hover:border-emerald-500"
                          }`}
                          title={isCompleted ? "Marked as complete" : "Mark as complete"}
                        >
                          <Check className={`w-3.5 h-3.5 transition-transform duration-200 ${isCompleted ? "scale-110 stroke-[3]" : "scale-100 stroke-[2]"}`} />
                        </button>
                      </div>
                    </AccordionTrigger>

                    <AccordionContent className="px-5 py-4 bg-slate-50 dark:bg-slate-950/80 border-t border-slate-100 dark:border-slate-800/80">
                      <div className="flex flex-col gap-3">
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-1">
                          Complete this learning module and take the quiz to test your comprehension.
                        </p>
                        <div className="flex gap-3 flex-wrap">
                          <button
                            onClick={() => handleToggleComplete(item._id)}
                            className={`px-4 py-2 text-sm font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer shadow-sm ${
                              isCompleted
                                ? "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-700"
                                : "bg-emerald-600 hover:bg-emerald-500 text-white"
                            }`}
                          >
                            <Check className="w-4 h-4" />
                            <span>{isCompleted ? "Mark Incomplete" : "Complete Lesson"}</span>
                          </button>

                          <button
                            onClick={() => navigate(`/quiz/${item.quiz || item._id}`)}
                            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-bold rounded-lg transition-all flex items-center gap-2 cursor-pointer shadow-sm"
                          >
                            <FileQuestion className="w-4 h-4" />
                            <span>Take Module Quiz</span>
                          </button>

                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SinglePurchasedCourse;

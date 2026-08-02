import { useGetSingleCourseHook } from "@/hooks/course.hook";
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { useCreateModule } from "@/hooks/module.hook";
import { Spinner } from "@/components/ui/spinner";
import { BookOpen, Video, Plus, ArrowLeft, PlayCircle, HelpCircle } from "lucide-react";
import InstructorQuizModal from "@/components/InstructorQuizModal";

const CreateModule = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data } = useGetSingleCourseHook(id);
  const [openModule, setOpenModule] = useState(false);
  const [selectedModuleForQuiz, setSelectedModuleForQuiz] = useState(null);

  const { register, handleSubmit, reset } = useForm();
  const { mutate, isPending } = useCreateModule();

  const moduleFormHandler = (data) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("video", data.video[0]);
    formData.append("courseId", id);

    mutate(formData, {
      onSuccess: () => {
        setOpenModule(false);
        reset();
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 transition-colors duration-300">
      <div className="max-w-5xl mx-auto">
        {/* Back link */}
        <button
          onClick={() => navigate("/dashboard/dashboardProduct")}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-bold text-sm mb-6 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Courses Catalog</span>
        </button>

        {/* Course Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10 pb-8 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
              {data?.title || "Course Curriculum"}
            </h1>
            <div className="flex items-center gap-2 mt-2 text-sm text-slate-500 dark:text-slate-400 font-medium">
              <BookOpen className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>Total Curriculum Modules: {data?.modules?.length || 0}</span>
            </div>
          </div>

          {/* Create Module Button */}
          <Dialog open={openModule} onOpenChange={setOpenModule}>
            <DialogTrigger className="inline-flex items-center gap-2 px-6 py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:scale-98 transition-all duration-200 cursor-pointer">
              <Plus className="w-5 h-5" />
              <span>Create New Module</span>
            </DialogTrigger>

            <DialogContent className="max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">New Module Definition</DialogTitle>
                <form
                  onSubmit={handleSubmit(moduleFormHandler)}
                  className="space-y-6 mt-6 text-left"
                >
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                      Module Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Introduction to React & Tailwind Setup"
                      className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                      {...register("title", { required: true })}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
                      Lesson Video File
                    </label>
                    <input
                      type="file"
                      accept="video/*"
                      className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-emerald-50 dark:file:bg-emerald-950/40 file:text-emerald-700 dark:file:text-emerald-400 hover:file:bg-emerald-100 dark:hover:file:bg-emerald-900/40 transition cursor-pointer"
                      {...register("video", { required: true })}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isPending}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-500 text-white font-black text-base rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    {isPending ? (
                      <>
                        <Spinner />
                        <span>Publishing Lesson...</span>
                      </>
                    ) : (
                      "Publish Module"
                    )}
                  </button>
                </form>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </div>

        {/* Modules List */}
        {data?.modules?.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-250 dark:border-slate-800 p-8 shadow-sm">
            <Video className="w-16 h-16 mx-auto mb-4 text-slate-400 dark:text-slate-600 animate-pulse" />
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-50">No Modules Published Yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-sm mx-auto text-sm font-medium">
              Begin structuring this course by adding your first high-quality video lesson module above.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data?.modules?.map((item, index) => (
              <div
                key={item._id || index}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl flex items-center justify-center flex-shrink-0 border border-emerald-100 dark:border-emerald-900/30">
                      <PlayCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-lg text-slate-900 dark:text-slate-50 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors truncate">
                        {item.title}
                      </h3>
                      <p className="text-xs font-black uppercase tracking-wider text-slate-400 mt-1">Module {index + 1}</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <button
                    onClick={() => setSelectedModuleForQuiz(item)}
                    className="w-full py-2.5 px-4 bg-slate-100 hover:bg-emerald-600 dark:bg-slate-800 dark:hover:bg-emerald-600 text-slate-700 hover:text-white dark:text-slate-300 dark:hover:text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    <HelpCircle className="w-4 h-4" />
                    <span>Manage Quiz Questions</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Instructor Quiz Manager Modal */}
        {selectedModuleForQuiz && (
          <InstructorQuizModal
            module={selectedModuleForQuiz}
            isOpen={!!selectedModuleForQuiz}
            onClose={() => setSelectedModuleForQuiz(null)}
          />
        )}
      </div>
    </div>
  );
};

export default CreateModule;


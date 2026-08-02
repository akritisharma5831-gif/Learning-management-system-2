import { useCreateCouseHook, useGetCourseHook } from "@/hooks/course.hook";
import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const DashboardProducts = () => {
  const { data } = useGetCourseHook();
  const navigate = useNavigate();
  const { register, handleSubmit, reset: resetForm } = useForm();
  const { mutate, isPending } = useCreateCouseHook();
  const [openModule, setOpenModule] = useState(false);

  const getCourseId = (id) => {
    navigate(`/dashboard/CourseModule/${id}`);
  };

  const createCourseHandler = (data) => {
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("description", data.description);
    formData.append("amount", data.amount);
    formData.append("thumbnail", data.thumbnail[0]);

    mutate(formData, {
      onSuccess: (res) => {
        toast.success(res.message);
        setOpenModule(false);
        resetForm();
      },
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 p-8 transition-colors duration-300">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-slate-50 tracking-tight">Courses Catalog</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mt-1">Manage and publish your curriculum</p>
        </div>

        <Dialog open={openModule} onOpenChange={setOpenModule}>
          <DialogTrigger
            disabled={isPending}
            className="px-6 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-500 hover:shadow-lg dark:hover:shadow-emerald-950/20 active:scale-98 transition duration-200 cursor-pointer disabled:opacity-55"
          >
            + Add Course
          </DialogTrigger>

          <DialogContent className="sm:max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black text-slate-900 dark:text-slate-50 tracking-tight">Create New Course</DialogTitle>
              <DialogDescription className="text-slate-500 dark:text-slate-400">
                <form
                  onSubmit={handleSubmit(createCourseHandler)}
                  className="mt-6 space-y-4 text-left"
                >
                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Course Title
                    </label>
                    <input
                      {...register("title", { required: true })}
                      placeholder="e.g., Ultimate Advanced React & Tailwind Masterclass"
                      className="w-full p-3 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Description
                    </label>
                    <textarea
                      {...register("description", { required: true })}
                      placeholder="e.g., Master state management, routing, hooks, and advanced rendering patterns."
                      rows={3}
                      className="w-full p-3 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Tuition Fee (INR)
                    </label>
                    <input
                      type="number"
                      {...register("amount", { required: true })}
                      placeholder="e.g., 2999"
                      className="w-full p-3 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1">
                      Thumbnail Image
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      {...register("thumbnail", { required: true })}
                      className="w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-emerald-50 dark:file:bg-emerald-950/40 file:text-emerald-700 dark:file:text-emerald-400 hover:file:bg-emerald-100 dark:hover:file:bg-emerald-900/40 transition cursor-pointer"
                    />
                  </div>

                  <button
                    disabled={isPending}
                    type="submit"
                    className="w-full py-4 mt-2 bg-emerald-600 flex items-center justify-center text-white rounded-xl font-bold hover:bg-emerald-500 hover:shadow-lg transition cursor-pointer disabled:opacity-60"
                  >
                    {isPending ? <Spinner /> : "Publish Course"}
                  </button>
                </form>
              </DialogDescription>
            </DialogHeader>
          </DialogContent>
        </Dialog>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {data?.courses?.map((item) => (
          <div
            key={item._id}
            onClick={() => getCourseId(item._id)}
            className="cursor-pointer bg-white dark:bg-slate-900 rounded-2xl shadow-md hover:shadow-xl hover:-translate-y-1 border border-slate-100 dark:border-slate-800/80 p-5 group transition-all duration-300"
          >
            <div className="h-44 flex items-center justify-center bg-slate-100 dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-850">
              <img
                src={item.thumbnail || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80"}
                alt={item.title}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = `https://picsum.photos/seed/${encodeURIComponent(item.title || "course")}/800/600`;
                }}
                className="h-full w-full object-cover group-hover:scale-105 transition duration-300"
              />
            </div>

            <div className="mt-4">
              <h2 className="font-bold text-lg text-slate-900 dark:text-slate-50 line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                {item.title}
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                {item.description}
              </p>

              <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/50">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Price</span>
                <span className="font-black text-emerald-600 dark:text-emerald-400 text-lg">
                  ₹ {item.amount}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DashboardProducts;

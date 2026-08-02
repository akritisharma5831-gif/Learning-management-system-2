import { Spinner } from "@/components/ui/spinner";
import { useGetSingleCourseHook } from "@/hooks/course.hook";
import { usePayment } from "@/hooks/payment.hook";
import React from "react";
import { useParams } from "react-router-dom";

const SingleCourse = () => {
  const { id } = useParams();
  const { data, isLoading } = useGetSingleCourseHook(id);
  const { mutate, isPending } = usePayment();

  const purchaseHandler = (course) => {
    const product = {
      products: {
        _id: course._id,
        name: course.title,
        price: course.amount,
        image: course.thumbnail,
      },
    };
    mutate(product);
  };

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-12 px-4 transition-colors duration-300">
      <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 bg-white dark:bg-slate-900 rounded-3xl border border-slate-100 dark:border-slate-800/80 shadow-xl dark:shadow-slate-950/40 p-8 lg:p-12 transition-all duration-300">
        {/* Course Image */}
        <div className="flex items-center justify-center bg-slate-50 dark:bg-slate-950 rounded-2xl p-6 border border-slate-100 dark:border-slate-850">
          <img
            src={data?.thumbnail || "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=800&q=80"}
            alt={data?.title}
            referrerPolicy="no-referrer"
            onError={(e) => {
              e.currentTarget.src = `https://picsum.photos/seed/${encodeURIComponent(data?.title || "course")}/800/600`;
            }}
            className="w-full max-h-[320px] object-contain rounded-xl transform hover:scale-102 transition duration-300"
          />
        </div>

        {/* Course Details */}
        <div className="flex flex-col justify-between space-y-8">
          <div>
            <h1 className="text-3xl lg:text-4xl font-black text-slate-900 dark:text-slate-50 tracking-tight leading-tight mb-4">
              {data?.title}
            </h1>

            <p className="text-slate-600 dark:text-slate-300 mb-6 leading-relaxed text-base lg:text-lg">
              {data?.description ||
                "Upgrade your skills with this professional course."}
            </p>

            <div className="flex items-baseline gap-4 mb-8">
              <span className="text-4xl font-black text-emerald-600 dark:text-emerald-400">
                ₹{data?.amount}
              </span>
              <span className="text-lg text-slate-400 line-through font-medium">
                ₹{Number(data?.amount) + 999}
              </span>
            </div>
          </div>

          {/* CTA */}
          <button
            disabled={isPending}
            onClick={() => purchaseHandler(data)}
            className="w-full py-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-lg
            hover:shadow-lg dark:hover:shadow-emerald-950/20 active:scale-98 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {isPending ? <Spinner /> : "Unlock Full Course"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default SingleCourse;

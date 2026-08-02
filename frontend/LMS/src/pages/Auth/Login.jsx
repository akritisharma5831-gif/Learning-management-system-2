import { Spinner } from "@/components/ui/spinner";
import { useLoginHook } from "@/hooks/User.hook";
import React from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { Mail, Lock, GraduationCap } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const Login = () => {
  const { register, handleSubmit, setValue } = useForm();
  const { mutate, isPending } = useLoginHook();

  const loginFormHandler = (data) => {
    mutate(data);
  };

  const fillDemo = (email, password) => {
    setValue("email", email);
    setValue("password", password);
    mutate({ email, password });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4 transition-colors duration-300">
      {/* Decorative Blur Elements */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-emerald-500/10 dark:bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-teal-500/10 dark:bg-teal-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200/80 dark:border-slate-800 p-8 md:p-10 relative z-10 transition-all">
        {/* Theme Toggle Positioned Top Right */}
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>

        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shadow-lg shadow-emerald-600/20">
            <GraduationCap className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-slate-50 tracking-tight">Welcome Back</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
            Sign in to continue your learning journey
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(loginFormHandler)} className="space-y-5">
          {/* Email */}
          <div>
            <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              />
              <input
                type="email"
                placeholder="you@example.com"
                {...register("email", { required: true })}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Password
              </label>
            </div>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
              />
              <input
                type="password"
                placeholder="••••••••"
                {...register("password", { required: true })}
                className="w-full pl-11 pr-4 py-3.5 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-4 mt-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-all hover:shadow-lg hover:shadow-emerald-950/10 active:scale-98 disabled:opacity-60 flex items-center justify-center cursor-pointer"
          >
            {isPending ? <Spinner /> : "Sign In"}
          </button>

          {/* Quick Demo Logins */}
          <div className="pt-2">
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
              <span className="flex-shrink mx-3 text-xs text-slate-400 uppercase font-semibold">Or Quick Demo Login</span>
              <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={() => fillDemo("admin@lms.com", "admin123")}
                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold transition"
              >
                🔑 Admin Demo
              </button>
              <button
                type="button"
                onClick={() => fillDemo("student@lms.com", "student123")}
                className="py-2.5 px-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-lg text-xs font-semibold transition"
              >
                🎓 Student Demo
              </button>
            </div>
          </div>
        </form>

        {/* Footer */}
        <p className="text-sm text-center text-slate-600 dark:text-slate-400 mt-8 font-medium">
          Don't have an account?{" "}
          <Link
            to="/register"
            className="text-emerald-600 dark:text-emerald-400 font-bold hover:underline transition"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

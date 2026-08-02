import { useGetQuiz } from "@/hooks/quiz.hook";
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle,
  XCircle,
  Trophy,
  RotateCcw,
  Sparkles,
  Award,
} from "lucide-react";
import { toast } from "sonner";

const OPTION_LETTERS = ["A", "B", "C", "D"];

const Quiz = () => {
  const { id } = useParams();
  const { data, isLoading } = useGetQuiz(id);
  const navigate = useNavigate();

  const [selectedAnswer, setSelectedAnswer] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(null);

  const quiz = data?.quiz;
  const questions = quiz?.questions || [];
  const totalQuestions = questions.length;

  // Load past best score for this quiz from localStorage
  useEffect(() => {
    if (quiz?._id) {
      try {
        const saved = localStorage.getItem(`quiz_result_${quiz._id}`);
        if (saved) {
          const parsed = JSON.parse(saved);
          setBestScore(parsed.scorePct);
        }
      } catch {
        // Safe fallback
      }
    }
  }, [quiz]);

  const handleSelectAnswer = (questionId, selectedOption) => {
    setSelectedAnswer((prev) => ({
      ...prev,
      [questionId]: selectedOption,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let correctCount = 0;

    questions.forEach((question) => {
      if (selectedAnswer[question._id] === question.correctOption) {
        correctCount++;
      }
    });

    const pct = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;
    setScore(correctCount);
    setShowResult(true);

    // Save attempt result
    if (quiz?._id) {
      try {
        const resultPayload = {
          scorePct: pct,
          correctCount,
          totalQuestions,
          date: new Date().toISOString(),
        };
        localStorage.setItem(`quiz_result_${quiz._id}`, JSON.stringify(resultPayload));
        if (bestScore === null || pct > bestScore) {
          setBestScore(pct);
        }
      } catch {
        // Safe fallback
      }
    }

    if (pct >= 70) {
      toast.success(`Passed! You scored ${pct}% 🎉`);
    } else {
      toast.info(`You scored ${pct}%. Review the material and try again!`);
    }
  };

  const handleRetake = () => {
    setShowResult(false);
    setSelectedAnswer({});
    setScore(0);
  };

  const answeredCount = Object.keys(selectedAnswer).length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center transition-colors duration-300">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-slate-200 dark:border-slate-800 border-t-emerald-600 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-400 font-medium">Loading assessment questions...</p>
        </div>
      </div>
    );
  }

  if (!quiz || questions.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 max-w-md text-center shadow-xl">
          <Sparkles className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">No Questions Available</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 mb-6">
            This module quiz does not have any active questions published yet.
          </p>
          <button
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer transition"
          >
            Return to Course
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 px-4 transition-colors duration-300">
      <div className="max-w-3xl mx-auto">
        {showResult ? (
          // Automated Scoring Results View
          <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden transition-all duration-300">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white p-8 text-center relative overflow-hidden">
              <div className="relative z-10">
                <Trophy className="w-20 h-20 mx-auto mb-4 animate-bounce" />
                <h1 className="text-4xl font-black tracking-tight mb-2">Assessment Complete!</h1>
                <p className="text-emerald-100 text-base font-medium">Automated Evaluation Summary</p>
              </div>
            </div>

            {/* Score Showcase */}
            <div className="p-8 text-center border-b border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900">
              <div className="inline-block p-6 bg-slate-50 dark:bg-slate-950 rounded-3xl border border-slate-100 dark:border-slate-800 min-w-[240px]">
                <div className="text-6xl font-black text-slate-900 dark:text-slate-50 mb-2">
                  {score}
                  <span className="text-3xl text-slate-400 dark:text-slate-600">
                    /{totalQuestions}
                  </span>
                </div>
                <div className={`text-xl font-extrabold ${percentage >= 70 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {percentage}% Score
                </div>
              </div>

              <div className="mt-6 flex items-center justify-center gap-3">
                {percentage >= 70 ? (
                  <span className="px-4 py-1.5 bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 font-black text-xs uppercase tracking-wider rounded-full border border-emerald-300 dark:border-emerald-800 flex items-center gap-1.5">
                    <Award className="w-4 h-4" /> Passed Assessment
                  </span>
                ) : (
                  <span className="px-4 py-1.5 bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 font-black text-xs uppercase tracking-wider rounded-full border border-amber-300 dark:border-amber-800">
                    Needs Review (&lt;70%)
                  </span>
                )}
              </div>

              <p className="text-2xl font-black text-slate-800 dark:text-slate-200 mt-4">
                {score === totalQuestions
                  ? "🎉 Flawless Score! Elite Mastery!"
                  : percentage >= 70
                  ? "👏 Exceptional Comprehension!"
                  : percentage >= 50
                  ? "👍 Solid Effort! Keep Refining!"
                  : "📚 Review the lessons and try again!"}
              </p>
            </div>

            {/* Detailed Question Review with Explanations */}
            <div className="p-8 bg-slate-50/50 dark:bg-slate-950/40 space-y-6">
              <h3 className="text-xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                Detailed Question Review
              </h3>

              <div className="space-y-4">
                {questions.map((question, index) => {
                  const userAnswer = selectedAnswer[question._id];
                  const isCorrect = userAnswer === question.correctOption;

                  return (
                    <div
                      key={question._id}
                      className={`p-6 rounded-2xl border-2 transition-all ${
                        isCorrect
                          ? "border-emerald-500/80 bg-emerald-50/40 dark:bg-emerald-950/20"
                          : "border-red-500/80 bg-red-50/40 dark:bg-red-950/20"
                      }`}
                    >
                      {/* Question */}
                      <div className="flex items-start gap-3 mb-4">
                        {isCorrect ? (
                          <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                            Question {index + 1}
                          </span>
                          <p className="font-bold text-slate-900 dark:text-slate-100 mt-1">
                            {question.content}
                          </p>
                        </div>
                      </div>

                      {/* Answers */}
                      <div className="ml-9 space-y-2 text-sm pt-2 border-t border-slate-200/60 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-500 dark:text-slate-400">
                            Your Selection:
                          </span>
                          <span
                            className={
                              isCorrect
                                ? "text-emerald-600 dark:text-emerald-400 font-bold"
                                : "text-red-600 dark:text-red-400 font-bold"
                            }
                          >
                            {userAnswer || "Unanswered"}
                          </span>
                        </div>

                        {!isCorrect && (
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-slate-500 dark:text-slate-400">
                              Correct Answer:
                            </span>
                            <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                              {question.correctOption}
                            </span>
                          </div>
                        )}

                        {question.explanation && (
                          <div className="mt-3 pt-3 border-t border-slate-200/60 dark:border-slate-800 text-xs">
                            <span className="font-bold text-slate-700 dark:text-slate-300">
                              Explanation:{" "}
                            </span>
                            <span className="text-slate-600 dark:text-slate-400 italic">
                              {question.explanation}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Actions */}
            <div className="p-8 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex gap-4">
              <button
                onClick={() => navigate(-1)}
                className="flex-1 px-6 py-4 border-2 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-bold rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
              >
                <ArrowLeft className="w-5 h-5" />
                Return to Course
              </button>
              <button
                onClick={handleRetake}
                className="flex-1 px-6 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md text-sm"
              >
                <RotateCcw className="w-5 h-5" />
                Retake Quiz
              </button>
            </div>
          </div>
        ) : (
          // Quiz Taking View
          <div>
            {/* Header */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-800 p-6 mb-6 transition-all duration-300">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 font-bold text-sm mb-4 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Return to Course</span>
              </button>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h1 className="text-2xl md:text-3xl font-black text-slate-900 dark:text-slate-50 tracking-tight">
                  Module Knowledge Assessment
                </h1>
                {bestScore !== null && (
                  <span className="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-400 font-bold text-xs rounded-full border border-emerald-200 dark:border-emerald-800">
                    Best Score: {bestScore}%
                  </span>
                )}
              </div>
              <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium text-xs md:text-sm">
                Complete all {totalQuestions} multiple-choice questions to receive automated scoring
              </p>

              {/* Progress Bar */}
              <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="flex justify-between text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                  <span>Questions Answered</span>
                  <span>
                    {answeredCount} of {totalQuestions}
                  </span>
                </div>
                <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 transition-all duration-300"
                    style={{
                      width: `${(answeredCount / totalQuestions) * 100}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Questions Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {questions.map((question, index) => (
                <div
                  key={question._id}
                  className="bg-white dark:bg-slate-900 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-800 p-6 md:p-8 transition-all duration-300"
                >
                  {/* Question Header */}
                  <div className="mb-6">
                    <span className="inline-block px-3 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-black uppercase tracking-widest rounded-lg mb-3">
                      Question {index + 1}
                    </span>
                    <p className="text-lg md:text-xl font-bold text-slate-900 dark:text-slate-100 leading-relaxed">
                      {question.content}
                    </p>
                  </div>

                  {/* Options with A, B, C, D badges */}
                  <div className="space-y-3">
                    {question.options.map((option, optIndex) => {
                      const isSelected = selectedAnswer[question._id] === option;
                      const optionLetter = OPTION_LETTERS[optIndex] || `${optIndex + 1}`;

                      return (
                        <label
                          key={optIndex}
                          className={`flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
                            isSelected
                              ? "border-emerald-500 bg-emerald-50/40 dark:bg-emerald-950/20"
                              : "border-slate-100 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-500 hover:bg-slate-50 dark:hover:bg-slate-850/30 bg-slate-50/20 dark:bg-slate-900/40"
                          }`}
                        >
                          <div
                            className={`w-7 h-7 rounded-xl flex items-center justify-center font-black text-xs flex-shrink-0 transition-colors ${
                              isSelected
                                ? "bg-emerald-600 text-white"
                                : "bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {optionLetter}
                          </div>

                          <input
                            type="radio"
                            name={`question-${question._id}`}
                            value={option}
                            checked={isSelected}
                            onChange={() => handleSelectAnswer(question._id, option)}
                            className="hidden"
                          />

                          <span className="flex-1 text-slate-900 dark:text-slate-100 font-bold text-sm">
                            {option}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              ))}

              {/* Submit Button */}
              <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-lg border border-slate-200 dark:border-slate-800 p-6">
                <button
                  type="submit"
                  disabled={answeredCount < totalQuestions}
                  className={`w-full py-4 rounded-2xl font-black text-white text-base transition-all cursor-pointer ${
                    answeredCount < totalQuestions
                      ? "bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-600 cursor-not-allowed"
                      : "bg-emerald-600 hover:bg-emerald-500 hover:shadow-xl hover:shadow-emerald-950/10 active:scale-99"
                  }`}
                >
                  {answeredCount < totalQuestions
                    ? `Answer All Questions (${answeredCount}/${totalQuestions})`
                    : "Submit Assessment for Automated Scoring"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default Quiz;


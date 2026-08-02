import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useCheckQuiz, useAddManualQuestion, useDeleteQuestion, useCreateQuiz } from "@/hooks/quiz.hook";
import { HelpCircle, Plus, Trash2, Sparkles, CheckCircle2, ListPlus, AlertCircle } from "lucide-react";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";

const InstructorQuizModal = ({ module, isOpen, onClose }) => {
  const { data: quizData, isLoading: isChecking } = useCheckQuiz(module?._id);
  const { mutate: addQuestion, isPending: isAdding } = useAddManualQuestion();
  const { mutate: deleteQuestion, isPending: isDeleting } = useDeleteQuestion();
  const { mutate: generateQuiz, isPending: isGenerating } = useCreateQuiz();

  const [activeTab, setActiveTab] = useState("list"); // 'list' | 'add'

  // Form State
  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctOptionIndex, setCorrectOptionIndex] = useState(0); // 0 -> optionA
  const [explanation, setExplanation] = useState("");

  const quiz = quizData?.quiz;
  const questions = quiz?.questions || [];

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!questionText.trim()) {
      toast.error("Please enter a question");
      return;
    }
    if (!optionA.trim() || !optionB.trim()) {
      toast.error("At least Option A and Option B are required");
      return;
    }

    const options = [optionA.trim(), optionB.trim()];
    if (optionC.trim()) options.push(optionC.trim());
    if (optionD.trim()) options.push(optionD.trim());

    const correctValue = options[correctOptionIndex] || options[0];

    addQuestion(
      {
        moduleId: module._id,
        content: questionText.trim(),
        options,
        correctOption: correctValue,
        explanation: explanation.trim(),
      },
      {
        onSuccess: () => {
          setQuestionText("");
          setOptionA("");
          setOptionB("");
          setOptionC("");
          setOptionD("");
          setExplanation("");
          setCorrectOptionIndex(0);
          setActiveTab("list");
        },
      }
    );
  };

  const handleGenerateAI = () => {
    generateQuiz({
      moduleId: module._id,
      content: module.title,
    });
  };

  const handleDeleteQuestion = (qId) => {
    if (window.confirm("Are you sure you want to remove this question?")) {
      deleteQuestion(qId);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 overflow-hidden flex flex-col shadow-2xl">
        <DialogHeader className="pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <DialogTitle className="text-xl font-black text-slate-900 dark:text-slate-100">
                  Quiz Questions Manager
                </DialogTitle>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Module: <span className="font-semibold text-emerald-600 dark:text-emerald-400">{module?.title}</span>
                </p>
              </div>
            </div>

            {/* AI Generator Button */}
            <button
              onClick={handleGenerateAI}
              disabled={isGenerating}
              className="px-4 py-2 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
            >
              {isGenerating ? <Spinner className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
              <span>Auto-Generate Questions (AI)</span>
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-2 mt-4 pt-2">
            <button
              onClick={() => setActiveTab("list")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "list"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              <ListPlus className="w-4 h-4" />
              <span>Questions List ({questions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab("add")}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === "add"
                  ? "bg-emerald-600 text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              <Plus className="w-4 h-4" />
              <span>Add Custom Question</span>
            </button>
          </div>
        </DialogHeader>

        {/* Modal Content Area */}
        <div className="flex-1 overflow-y-auto py-4 px-1 space-y-4">
          {isChecking ? (
            <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
              <Spinner className="w-6 h-6 text-emerald-600" />
              <span className="text-sm">Loading quiz data...</span>
            </div>
          ) : activeTab === "list" ? (
            /* Questions List View */
            questions.length === 0 ? (
              <div className="py-12 text-center bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 p-8">
                <AlertCircle className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h4 className="text-base font-bold text-slate-800 dark:text-slate-200">No Questions Added Yet</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  Click "Add Custom Question" to write multiple-choice questions manually, or click "Auto-Generate Questions (AI)".
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {questions.map((q, idx) => (
                  <div
                    key={q._id || idx}
                    className="p-5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 relative group transition-all"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <span className="inline-block px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-md bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 mb-2">
                          Question {idx + 1}
                        </span>
                        <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                          {q.content}
                        </h4>

                        {/* Options */}
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          {q.options?.map((opt, oIdx) => {
                            const isCorrect = opt === q.correctOption;
                            return (
                              <div
                                key={oIdx}
                                className={`p-2.5 rounded-xl border font-medium flex items-center justify-between ${
                                  isCorrect
                                    ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200 font-bold"
                                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
                                }`}
                              >
                                <span className="truncate">{opt}</span>
                                {isCorrect && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
                                )}
                              </div>
                            );
                          })}
                        </div>

                        {q.explanation && (
                          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 italic bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80">
                            <span className="font-bold not-italic text-slate-700 dark:text-slate-300">Explanation: </span>
                            {q.explanation}
                          </p>
                        )}
                      </div>

                      {/* Delete Action */}
                      <button
                        onClick={() => handleDeleteQuestion(q._id)}
                        disabled={isDeleting}
                        className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition cursor-pointer"
                        title="Delete question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : (
            /* Add Question Form View */
            <form onSubmit={handleAddQuestion} className="space-y-4">
              <div>
                <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                  Question Text <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={questionText}
                  onChange={(e) => setQuestionText(e.target.value)}
                  placeholder="e.g. What hook is used to handle side effects in React?"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {/* Multiple Choice Options */}
              <div className="space-y-2">
                <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400">
                  Multiple-Choice Options (Mark the radio for the correct answer)
                </label>

                {[
                  { label: "Option A", val: optionA, set: setOptionA, idx: 0, required: true },
                  { label: "Option B", val: optionB, set: setOptionB, idx: 1, required: true },
                  { label: "Option C (Optional)", val: optionC, set: setOptionC, idx: 2, required: false },
                  { label: "Option D (Optional)", val: optionD, set: setOptionD, idx: 3, required: false },
                ].map((opt) => (
                  <div key={opt.idx} className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="correctOptionRadio"
                      checked={correctOptionIndex === opt.idx}
                      onChange={() => setCorrectOptionIndex(opt.idx)}
                      className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                      title="Mark as correct option"
                    />
                    <input
                      type="text"
                      value={opt.val}
                      onChange={(e) => opt.set(e.target.value)}
                      placeholder={`${opt.label} ${opt.required ? "*" : ""}`}
                      className={`flex-1 px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 ${
                        correctOptionIndex === opt.idx
                          ? "border-emerald-500 font-bold bg-emerald-50/20"
                          : "border-slate-200 dark:border-slate-800"
                      }`}
                    />
                  </div>
                ))}
              </div>

              {/* Explanation */}
              <div>
                <label className="block text-xs font-black uppercase text-slate-600 dark:text-slate-400 mb-1.5">
                  Explanation (Shown after student submits)
                </label>
                <input
                  type="text"
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="e.g. useEffect is designed specifically for handling side effects like data fetching and subscriptions."
                  className="w-full px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={isAdding}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isAdding ? <Spinner className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>Save Question to Module Quiz</span>
              </button>
            </form>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default InstructorQuizModal;

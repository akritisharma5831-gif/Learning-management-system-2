import { GoogleGenAI } from "@google/genai";
import { Quiz } from "../models/quiz.model.js";
import { ENV } from "../config/env.js";
import { Questions } from "../models/question.model.js";
import { Modules } from "../models/module.model.js";

const ai = new GoogleGenAI({ apiKey: ENV.GEMINI_API_KEY || process.env.GEMINI_API_KEY });

export const checkQuiz = async (req, res) => {
  try {
    const moduleId = req.params.id;

    // Search quiz by moduleId
    let quiz = await Quiz.findOne({ moduleId }).populate("questions");

    if (!quiz) {
      // Check if module itself references a quiz
      const mod = await Modules.findById(moduleId).populate({
        path: "quiz",
        populate: { path: "questions" },
      });
      if (mod && mod.quiz) {
        quiz = mod.quiz;
      }
    }

    return res.status(200).json({
      success: true,
      hasQuiz: !!quiz,
      quiz: quiz || null,
    });
  } catch (error) {
    console.error("Error in checkQuiz:", error);
    return res.status(500).json({ message: "Error checking quiz status" });
  }
};

export const generateQuiz = async (req, res) => {
  try {
    const { moduleId, content } = req.body;
    if (!moduleId || !content) {
      return res.status(400).json({
        message: "Module ID and content description are required",
      });
    }

    let existingQuiz = await Quiz.findOne({ moduleId }).populate("questions");

    if (existingQuiz && existingQuiz.questions?.length > 0) {
      return res.status(200).json({
        message: "A quiz already exists for this module",
        quiz: existingQuiz,
      });
    }

    if (!existingQuiz) {
      existingQuiz = await Quiz.create({
        userId: req.user._id,
        moduleId,
        questions: [],
      });
    }

    const prompt = `Generate 5 high-quality technical multiple-choice questions for the lesson titled "${content}". Each question must have 4 options, 1 correct option (matching one of the options verbatim), and a brief explanation. Return ONLY valid JSON in this structure with no markdown wrapping:
    {
      "questions": [
        {
          "question": "string",
          "options": ["string", "string", "string", "string"],
          "correctOption": "string",
          "explanation": "string"
        }
      ]
    }`;

    let generateQuestion = [];
    try {
      const result = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
      });
      const text = result.text || "";
      const cleanText = text.replace(/```json/gi, "").replace(/```/g, "").trim();
      const parsed = JSON.parse(cleanText);
      generateQuestion = parsed.questions || [];
    } catch (aiErr) {
      console.warn("Gemini quiz generation fallback:", aiErr.message);
      // Fallback predefined questions if AI fails
      generateQuestion = [
        {
          question: `What is a core concept covered in ${content}?`,
          options: ["Understanding key principles", "Ignoring best practices", "Deprecating state management", "Bypassing API endpoints"],
          correctOption: "Understanding key principles",
          explanation: "Mastering fundamental principles is essential for deep module comprehension."
        },
        {
          question: `Which approach is recommended when implementing ${content}?`,
          options: ["Writing modular, reusable code", "Hardcoding dynamic values", "Avoiding error handling", "Executing blocking operations"],
          correctOption: "Writing modular, reusable code",
          explanation: "Modularity enhances maintainability and scalability."
        }
      ];
    }

    const createdQuestions = [];
    for (const q of generateQuestion) {
      const doc = await Questions.create({
        quizId: existingQuiz._id,
        content: q.question,
        options: q.options,
        correctOption: q.correctOption,
        explanation: q.explanation || "Correct answer based on curriculum standards.",
      });
      createdQuestions.push(doc);
    }

    const ids = createdQuestions.map((q) => q._id);

    const updatedQuiz = await Quiz.findByIdAndUpdate(
      existingQuiz._id,
      { $push: { questions: { $each: ids } } },
      { new: true }
    ).populate("questions");

    await Modules.findByIdAndUpdate(moduleId, { quiz: existingQuiz._id }, { new: true });

    return res.status(201).json({
      message: "Quiz generated successfully",
      quiz: updatedQuiz,
    });
  } catch (error) {
    console.error("Error in generateQuiz:", error);
    return res.status(500).json({ message: "Failed to generate quiz" });
  }
};

export const getQuiz = async (req, res) => {
  try {
    const quizId = req.params.id;

    if (!quizId) {
      return res.status(400).json({ message: "Quiz ID is required" });
    }

    let quiz = await Quiz.findById(quizId).populate("questions");

    if (!quiz) {
      // Try finding by moduleId
      quiz = await Quiz.findOne({ moduleId: quizId }).populate("questions");
    }

    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    return res.status(200).json({
      success: true,
      quiz,
    });
  } catch (error) {
    console.error("Error in getQuiz:", error);
    return res.status(500).json({ message: "Error retrieving quiz" });
  }
};

// Add manual multiple-choice question to a module quiz (Instructor route)
export const addManualQuestion = async (req, res) => {
  try {
    const { moduleId, content, options, correctOption, explanation } = req.body;

    if (!moduleId || !content || !options || options.length < 2 || !correctOption) {
      return res.status(400).json({
        message: "Question text, at least 2 options, and a correct option are required.",
      });
    }

    let quiz = await Quiz.findOne({ moduleId });

    if (!quiz) {
      quiz = await Quiz.create({
        userId: req.user._id,
        moduleId,
        questions: [],
      });
      await Modules.findByIdAndUpdate(moduleId, { quiz: quiz._id });
    }

    const newQuestion = await Questions.create({
      quizId: quiz._id,
      content,
      options,
      correctOption,
      explanation: explanation || "",
    });

    quiz.questions.push(newQuestion._id);
    await quiz.save();

    const fullQuiz = await Quiz.findById(quiz._id).populate("questions");

    return res.status(201).json({
      message: "Question added successfully",
      question: newQuestion,
      quiz: fullQuiz,
    });
  } catch (error) {
    console.error("Error in addManualQuestion:", error);
    return res.status(500).json({ message: "Failed to add question" });
  }
};

// Delete a question from a quiz (Instructor route)
export const deleteQuestion = async (req, res) => {
  try {
    const { questionId } = req.params;

    const question = await Questions.findById(questionId);
    if (!question) {
      return res.status(404).json({ message: "Question not found" });
    }

    await Questions.findByIdAndDelete(questionId);
    await Quiz.findByIdAndUpdate(question.quizId, {
      $pull: { questions: questionId },
    });

    return res.status(200).json({ message: "Question deleted successfully" });
  } catch (error) {
    console.error("Error in deleteQuestion:", error);
    return res.status(500).json({ message: "Failed to delete question" });
  }
};

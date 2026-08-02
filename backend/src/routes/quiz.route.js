import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  checkQuiz,
  generateQuiz,
  getQuiz,
  addManualQuestion,
  deleteQuestion,
} from "../controllers/quiz.controller.js";

const quizRoute = express.Router();

quizRoute.get("/checkQuiz/:id", protectRoute, checkQuiz);
quizRoute.post("/generateQuiz", protectRoute, generateQuiz);
quizRoute.get("/getQuiz/:id", protectRoute, getQuiz);

// Instructor routes for custom question management
quizRoute.post("/addQuestion", protectRoute, addManualQuestion);
quizRoute.delete("/question/:questionId", protectRoute, deleteQuestion);

export default quizRoute;

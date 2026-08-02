import bcrypt from "bcryptjs";
import { User } from "../models/user.model.js";
import { Course } from "../models/course.model.js";
import { Modules } from "../models/module.model.js";
import { Quiz } from "../models/quiz.model.js";
import { Questions } from "../models/question.model.js";
import { ENV } from "./env.js";

export const seedData = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log("Database already contains data, skipping seed.");
      return;
    }

    console.log("Seeding database with initial demo data...");

    const hashedAdminPassword = await bcrypt.hash("admin123", 10);
    const hashedStudentPassword = await bcrypt.hash("student123", 10);

    const adminEmail = ENV.ADMIN || "admin@lms.com";

    const adminUser = await User.create({
      fullName: "Admin Instructor",
      email: adminEmail,
      password: hashedAdminPassword,
      admin: true,
      profilePhoto: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150"
    });

    const studentUser = await User.create({
      fullName: "Alex Student",
      email: "student@lms.com",
      password: hashedStudentPassword,
      admin: false,
      profilePhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150"
    });

    // Sample Quiz Questions
    const q1 = await Questions.create({
      question: "What hook is used for side effects in React?",
      options: ["useState", "useEffect", "useContext", "useReducer"],
      answer: "useEffect"
    });

    const q2 = await Questions.create({
      question: "Which keyword defines a block-scoped variable in JavaScript?",
      options: ["var", "let", "global", "def"],
      answer: "let"
    });

    const sampleQuiz = await Quiz.create({
      title: "React Fundamentals Assessment",
      questions: [q1._id, q2._id]
    });

    // Sample Module
    const module1 = await Modules.create({
      title: "Module 1: Introduction to Modern React 19",
      video: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      quiz: sampleQuiz._id
    });

    const module2 = await Modules.create({
      title: "Module 2: Server State & API Integration",
      video: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4"
    });

    // Sample Courses
    const course1 = await Course.create({
      userId: adminUser._id,
      title: "Full-Stack Web Development Mastery",
      description: "Master modern web development from frontend React to backend Express, REST APIs, and database management.",
      thumbnail: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600",
      amount: 49,
      modules: [module1._id, module2._id]
    });

    module1.courseId = course1._id;
    await module1.save();

    module2.courseId = course1._id;
    await module2.save();

    await Course.create({
      userId: adminUser._id,
      title: "Generative AI & LLM Application Building",
      description: "Learn to harness Gemini APIs, agentic AI, function calling, and full-stack prompt engineering.",
      thumbnail: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600",
      amount: 89,
      modules: []
    });

    await Course.create({
      userId: adminUser._id,
      title: "UI/UX Design Systems & Tailwind CSS",
      description: "Craft accessible, high-performance web components with modern design principles and utility-first CSS.",
      thumbnail: "https://images.unsplash.com/photo-1581291518633-83b4ebd1d83e?w=600",
      amount: 29,
      modules: []
    });

    console.log("Database seeded successfully!");
    console.log(`Demo Admin Login: ${adminEmail} / admin123`);
    console.log(`Demo Student Login: student@lms.com / student123`);
  } catch (error) {
    console.error("Error seeding database:", error);
  }
};

import type { PersonalInfo } from "../types"; 

/** Explicit download filename so the browser never falls back to the URL or a server-supplied name. */
export const cvFileName = "Hamdy-Khaled-FullStack-Developer-CV.pdf";

/**
 * Served from `public/cv` (not `src/assets`) so the URL keeps its readable name
 * instead of Vite's content hash. Keep in sync with the `Content-Disposition`
 * header for `/cv/*.pdf` in `vercel.json`.
 */
export const cvUrl = "/cv/hamdy-khaled-fullstack-developer-cv.pdf";

export const personalInfo: PersonalInfo = {
  name: "Hamdy Khaled",
  nameAr: "حمدي خالد",
  title: "Full-Stack Web Developer",
  titleAr: "مطور ويب متكامل",
  summary:
    "I develop scalable, high-performance web applications with .NET and React. Focused on technical precision and user-centric architecture.",
  summaryAr:
    "أطوّر تطبيقات ويب قابلة للأداء العالي والتوسع باستخدام .NET و React. أركز على الدقة التقنية والتصميم المتمحور حول المستخدم.",
  // profileImage: "/profile.jpg",
  email: "hamdydkhaled59990@gmail.com",
  linkedin: "https://www.linkedin.com/in/hamdy-khaled-dev",
  github: "https://github.com/HamdyCS",
  whatsapp: "https://api.whatsapp.com/send/?phone=%2B201204076519&text&type=phone_number&app_absent=0",
  location: "Egypt",
  locationAr: "مصر",
  yearsOfExperience: 2,
  projectCount: 15,
  specializations: [
    "Clean Architecture",
    "CQRS",
    "REST APIs",
    "Performance Optimization",
  ],
};

// User types
export interface User {
  id: number;
  fullName: string;
  grade: string;
  schoolName?: string;
  selectedSubjects: string[];
  reminderTime: string;
  dailyQuestions: number;
  profilePhotoUrl?: string;
  studyReminders: boolean;
  forumNotifications: boolean;
}

export interface LoginRequest {
  phone?: string;
  email?: string;
}

export interface RegisterRequest {
  phone?: string;
  email?: string;
  fullName: string;
  grade: string;
  schoolName?: string;
  selectedSubjects: string[];
  reminderTime: string;
  dailyQuestions: number;
}

// Quiz types
export interface Question {
  id: number;
  questionText: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  subject: string;
}

export interface QuizSession {
  sessionId: number;
  questions: Question[];
  timeLimit: number; // in seconds
}

export interface QuizAnswer {
  questionId: number;
  userAnswer: string;
}

export interface QuizSubmission {
  sessionId: number;
  answers: QuizAnswer[];
  timeTaken: number; // in seconds
}

export interface QuizResult {
  totalQuestions: number;
  correctAnswers: number;
  incorrectAnswers: number;
  percentage: number;
  timeTaken: number;
  message: string;
}

export interface QuizReview {
  session: {
    totalQuestions: number;
    correctAnswers: number;
    timeTaken: number;
    percentage: number;
  };
  review: QuizReviewItem[];
}

export interface QuizReviewItem {
  questionId: number;
  questionText: string;
  options: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation?: string;
  subject: string;
}

// Progress types
export interface WeeklyProgress {
  weekProgress: boolean[]; // Array of 7 booleans for Mon-Sun
  dayStreak: number;
  completedThisWeek: number;
}

export interface MonthlyProgress {
  completedDays: number;
  target: number;
  percentage: number;
}

export interface UserStats {
  totalQuestions: number;
  overallAccuracy: number;
  last30Days: DailyActivity[];
}

export interface DailyActivity {
  date: string;
  correct: number;
  total: number;
  accuracy: number;
}

// API Response types
export interface AuthResponse {
  exists: boolean;
  user?: User;
  token?: string;
}

export interface ApiError {
  error: string;
}

// Forum types (for future implementation)
export interface ForumPost {
  id: number;
  userId: number;
  title: string;
  content: string;
  subjectTag?: string;
  postType: 'question' | 'note' | 'study_tip';
  fileUrls: string[];
  likesCount: number;
  repliesCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ForumReply {
  id: number;
  postId: number;
  userId: number;
  content: string;
  fileUrls: string[];
  likesCount: number;
  createdAt: string;
}

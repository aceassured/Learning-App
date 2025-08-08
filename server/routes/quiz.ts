import { Router } from 'express';
import {
  getTodayQuizStatus,
  getWeeklyProgress,
  getMonthlyProgress,
  startQuizSession,
  submitQuizAnswers,
  getQuizReview,
  getUserStats,
} from '../controllers/quizController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

// All quiz routes require authentication
router.use(authenticateToken);

// GET /api/quiz/today - Get today's quiz status
router.get('/today', getTodayQuizStatus);

// GET /api/quiz/weekly-progress - Get weekly progress
router.get('/weekly-progress', getWeeklyProgress);

// GET /api/quiz/monthly-progress - Get monthly progress
router.get('/monthly-progress', getMonthlyProgress);

// POST /api/quiz/start - Start new quiz session
router.post('/start', startQuizSession);

// POST /api/quiz/submit - Submit quiz answers
router.post('/submit', submitQuizAnswers);

// GET /api/quiz/review/:sessionId - Get quiz review
router.get('/review/:sessionId', getQuizReview);

// GET /api/quiz/stats - Get user statistics
router.get('/stats', getUserStats);

export default router;

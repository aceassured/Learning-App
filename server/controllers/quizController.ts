import { RequestHandler } from 'express';
import { query } from '../models/database';

// Get today's quiz status
export const getTodayQuizStatus: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).userId;
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

    const result = await query(
      'SELECT * FROM user_quiz_sessions WHERE user_id = $1 AND quiz_date = $2',
      [userId, today]
    );

    const session = result.rows[0];
    
    res.json({
      completed: session ? session.completed : false,
      session: session ? {
        questionsAnswered: session.questions_answered,
        correctAnswers: session.correct_answers,
        timeTaken: session.time_taken,
      } : null,
    });
  } catch (error) {
    console.error('Error getting quiz status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user's weekly progress
export const getWeeklyProgress: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).userId;
    
    // Get current week's dates (Monday to Sunday)
    const today = new Date();
    const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday, etc.
    const monday = new Date(today);
    monday.setDate(today.getDate() - (currentDay === 0 ? 6 : currentDay - 1));
    
    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      weekDates.push(date.toISOString().split('T')[0]);
    }

    const result = await query(
      `SELECT quiz_date, completed FROM user_quiz_sessions 
       WHERE user_id = $1 AND quiz_date = ANY($2)`,
      [userId, weekDates]
    );

    const completedDates = new Set(
      result.rows.filter(row => row.completed).map(row => row.quiz_date)
    );

    const weekProgress = weekDates.map(date => completedDates.has(date));
    
    // Calculate streak (consecutive completed days from start of week)
    let dayStreak = 0;
    for (const completed of weekProgress) {
      if (completed) {
        dayStreak++;
      } else {
        break;
      }
    }

    res.json({
      weekProgress,
      dayStreak,
      completedThisWeek: completedDates.size,
    });
  } catch (error) {
    console.error('Error getting weekly progress:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get monthly progress
export const getMonthlyProgress: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).userId;
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    const result = await query(
      `SELECT COUNT(*) as completed_days FROM user_quiz_sessions 
       WHERE user_id = $1 AND completed = true 
       AND quiz_date >= $2 AND quiz_date <= $3`,
      [userId, startOfMonth.toISOString().split('T')[0], endOfMonth.toISOString().split('T')[0]]
    );

    const completedDays = parseInt(result.rows[0].completed_days);
    const target = 25; // Monthly target

    res.json({
      completedDays,
      target,
      percentage: Math.round((completedDays / target) * 100),
    });
  } catch (error) {
    console.error('Error getting monthly progress:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Start a new quiz session
export const startQuizSession: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).userId;
    const today = new Date().toISOString().split('T')[0];

    // Check if user already has a session for today
    const existingSession = await query(
      'SELECT id FROM user_quiz_sessions WHERE user_id = $1 AND quiz_date = $2',
      [userId, today]
    );

    if (existingSession.rows.length > 0) {
      return res.status(400).json({ error: 'Quiz already started for today' });
    }

    // Get user's selected subjects and daily question count
    const userResult = await query(
      'SELECT selected_subjects, daily_questions FROM users WHERE id = $1',
      [userId]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const { selected_subjects, daily_questions } = userResult.rows[0];

    // Get random questions from user's subjects
    const questionsResult = await query(
      `SELECT q.id, q.question_text, q.options, q.correct_answer, s.name as subject
       FROM questions q
       JOIN subjects s ON q.subject_id = s.id
       WHERE s.name = ANY($1)
       ORDER BY RANDOM()
       LIMIT $2`,
      [selected_subjects, daily_questions]
    );

    if (questionsResult.rows.length === 0) {
      return res.status(404).json({ error: 'No questions available for your subjects' });
    }

    // Create new quiz session
    const sessionResult = await query(
      'INSERT INTO user_quiz_sessions (user_id, quiz_date) VALUES ($1, $2) RETURNING id',
      [userId, today]
    );

    const sessionId = sessionResult.rows[0].id;

    // Return questions without correct answers
    const questions = questionsResult.rows.map(q => ({
      id: q.id,
      questionText: q.question_text,
      options: q.options,
      subject: q.subject,
    }));

    res.json({
      sessionId,
      questions,
      timeLimit: 300, // 5 minutes in seconds
    });
  } catch (error) {
    console.error('Error starting quiz session:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Submit quiz answers
export const submitQuizAnswers: RequestHandler = async (req, res) => {
  try {
    const { sessionId, answers, timeTaken } = req.body;
    const userId = (req as any).userId;

    if (!sessionId || !answers || !Array.isArray(answers)) {
      return res.status(400).json({ error: 'Session ID and answers are required' });
    }

    // Verify session belongs to user
    const sessionResult = await query(
      'SELECT id FROM user_quiz_sessions WHERE id = $1 AND user_id = $2',
      [sessionId, userId]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Quiz session not found' });
    }

    let correctAnswers = 0;

    // Process each answer
    for (const answer of answers) {
      const { questionId, userAnswer } = answer;

      // Get correct answer
      const questionResult = await query(
        'SELECT correct_answer FROM questions WHERE id = $1',
        [questionId]
      );

      if (questionResult.rows.length === 0) continue;

      const correctAnswer = questionResult.rows[0].correct_answer;
      const isCorrect = userAnswer === correctAnswer;

      if (isCorrect) correctAnswers++;

      // Save user's answer
      await query(
        'INSERT INTO user_quiz_answers (session_id, question_id, user_answer, is_correct) VALUES ($1, $2, $3, $4)',
        [sessionId, questionId, userAnswer, isCorrect]
      );
    }

    // Update session
    await query(
      `UPDATE user_quiz_sessions 
       SET questions_answered = $1, correct_answers = $2, time_taken = $3, completed = true
       WHERE id = $4`,
      [answers.length, correctAnswers, timeTaken, sessionId]
    );

    const percentage = Math.round((correctAnswers / answers.length) * 100);

    res.json({
      totalQuestions: answers.length,
      correctAnswers,
      incorrectAnswers: answers.length - correctAnswers,
      percentage,
      timeTaken,
      message: 'Quiz completed successfully',
    });
  } catch (error) {
    console.error('Error submitting quiz answers:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get quiz review
export const getQuizReview: RequestHandler = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = (req as any).userId;

    // Verify session belongs to user
    const sessionResult = await query(
      'SELECT * FROM user_quiz_sessions WHERE id = $1 AND user_id = $2',
      [sessionId, userId]
    );

    if (sessionResult.rows.length === 0) {
      return res.status(404).json({ error: 'Quiz session not found' });
    }

    const session = sessionResult.rows[0];

    // Get all answers with questions
    const answersResult = await query(
      `SELECT 
         qa.question_id, qa.user_answer, qa.is_correct,
         q.question_text, q.options, q.correct_answer, q.explanation,
         s.name as subject
       FROM user_quiz_answers qa
       JOIN questions q ON qa.question_id = q.id
       JOIN subjects s ON q.subject_id = s.id
       WHERE qa.session_id = $1
       ORDER BY qa.answered_at`,
      [sessionId]
    );

    const review = answersResult.rows.map(row => ({
      questionId: row.question_id,
      questionText: row.question_text,
      options: row.options,
      userAnswer: row.user_answer,
      correctAnswer: row.correct_answer,
      isCorrect: row.is_correct,
      explanation: row.explanation,
      subject: row.subject,
    }));

    res.json({
      session: {
        totalQuestions: session.questions_answered,
        correctAnswers: session.correct_answers,
        timeTaken: session.time_taken,
        percentage: Math.round((session.correct_answers / session.questions_answered) * 100),
      },
      review,
    });
  } catch (error) {
    console.error('Error getting quiz review:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user statistics
export const getUserStats: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).userId;

    // Total questions attempted
    const totalResult = await query(
      'SELECT SUM(questions_answered) as total_questions FROM user_quiz_sessions WHERE user_id = $1 AND completed = true',
      [userId]
    );

    // Overall accuracy
    const accuracyResult = await query(
      'SELECT SUM(correct_answers) as total_correct, SUM(questions_answered) as total_answered FROM user_quiz_sessions WHERE user_id = $1 AND completed = true',
      [userId]
    );

    const totalQuestions = parseInt(totalResult.rows[0].total_questions || '0');
    const totalCorrect = parseInt(accuracyResult.rows[0].total_correct || '0');
    const totalAnswered = parseInt(accuracyResult.rows[0].total_answered || '0');
    const overallAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

    // Last 30 days activity
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activityResult = await query(
      `SELECT quiz_date, correct_answers, questions_answered 
       FROM user_quiz_sessions 
       WHERE user_id = $1 AND completed = true 
       AND quiz_date >= $2 
       ORDER BY quiz_date`,
      [userId, thirtyDaysAgo.toISOString().split('T')[0]]
    );

    res.json({
      totalQuestions,
      overallAccuracy,
      last30Days: activityResult.rows.map(row => ({
        date: row.quiz_date,
        correct: row.correct_answers,
        total: row.questions_answered,
        accuracy: Math.round((row.correct_answers / row.questions_answered) * 100),
      })),
    });
  } catch (error) {
    console.error('Error getting user stats:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

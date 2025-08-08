import { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { query } from '../models/database';

interface LoginRequest {
  phone?: string;
  email?: string;
}

interface RegisterRequest {
  phone?: string;
  email?: string;
  fullName: string;
  grade: string;
  schoolName?: string;
  selectedSubjects: string[];
  reminderTime: string;
  dailyQuestions: number;
}

// Check if user exists (login)
export const checkUser: RequestHandler = async (req, res) => {
  try {
    const { phone, email }: LoginRequest = req.body;

    if (!phone && !email) {
      return res.status(400).json({ error: 'Phone or email is required' });
    }

    let user;
    if (phone) {
      const result = await query('SELECT * FROM users WHERE phone = $1', [phone]);
      user = result.rows[0];
    } else if (email) {
      const result = await query('SELECT * FROM users WHERE email = $1', [email]);
      user = result.rows[0];
    }

    if (user) {
      // Generate JWT token
      const token = jwt.sign(
        { userId: user.id, phone: user.phone, email: user.email },
        process.env.JWT_SECRET || 'fallback_secret',
        { expiresIn: '7d' }
      );

      res.json({
        exists: true,
        user: {
          id: user.id,
          fullName: user.full_name,
          grade: user.grade,
          schoolName: user.school_name,
          selectedSubjects: user.selected_subjects,
          reminderTime: user.reminder_time,
          dailyQuestions: user.daily_questions,
        },
        token,
      });
    } else {
      res.json({ exists: false });
    }
  } catch (error) {
    console.error('Error checking user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Register new user
export const registerUser: RequestHandler = async (req, res) => {
  try {
    const {
      phone,
      email,
      fullName,
      grade,
      schoolName,
      selectedSubjects,
      reminderTime,
      dailyQuestions,
    }: RegisterRequest = req.body;

    if (!fullName || !grade || !selectedSubjects || selectedSubjects.length < 3) {
      return res.status(400).json({ 
        error: 'Full name, grade, and at least 3 subjects are required' 
      });
    }

    // Check if user already exists
    let existingUser;
    if (phone) {
      const result = await query('SELECT id FROM users WHERE phone = $1', [phone]);
      existingUser = result.rows[0];
    } else if (email) {
      const result = await query('SELECT id FROM users WHERE email = $1', [email]);
      existingUser = result.rows[0];
    }

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Create new user
    const result = await query(
      `INSERT INTO users 
       (phone, email, full_name, grade, school_name, selected_subjects, reminder_time, daily_questions)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, full_name, grade, school_name, selected_subjects, reminder_time, daily_questions`,
      [phone, email, fullName, grade, schoolName, selectedSubjects, reminderTime, dailyQuestions]
    );

    const newUser = result.rows[0];

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id, phone, email },
      process.env.JWT_SECRET || 'fallback_secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: newUser.id,
        fullName: newUser.full_name,
        grade: newUser.grade,
        schoolName: newUser.school_name,
        selectedSubjects: newUser.selected_subjects,
        reminderTime: newUser.reminder_time,
        dailyQuestions: newUser.daily_questions,
      },
      token,
    });
  } catch (error) {
    console.error('Error registering user:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Get user profile
export const getUserProfile: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).userId; // From auth middleware

    const result = await query(
      'SELECT id, full_name, grade, school_name, selected_subjects, reminder_time, daily_questions, profile_photo_url, study_reminders, forum_notifications FROM users WHERE id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = result.rows[0];
    res.json({
      id: user.id,
      fullName: user.full_name,
      grade: user.grade,
      schoolName: user.school_name,
      selectedSubjects: user.selected_subjects,
      reminderTime: user.reminder_time,
      dailyQuestions: user.daily_questions,
      profilePhotoUrl: user.profile_photo_url,
      studyReminders: user.study_reminders,
      forumNotifications: user.forum_notifications,
    });
  } catch (error) {
    console.error('Error getting user profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// Update user profile
export const updateUserProfile: RequestHandler = async (req, res) => {
  try {
    const userId = (req as any).userId;
    const {
      fullName,
      schoolName,
      dailyQuestions,
      reminderTime,
      studyReminders,
      forumNotifications,
    } = req.body;

    const result = await query(
      `UPDATE users 
       SET full_name = $1, school_name = $2, daily_questions = $3, 
           reminder_time = $4, study_reminders = $5, forum_notifications = $6,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING full_name, school_name, daily_questions, reminder_time, study_reminders, forum_notifications`,
      [fullName, schoolName, dailyQuestions, reminderTime, studyReminders, forumNotifications, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updatedUser = result.rows[0];
    res.json({
      message: 'Profile updated successfully',
      user: {
        fullName: updatedUser.full_name,
        schoolName: updatedUser.school_name,
        dailyQuestions: updatedUser.daily_questions,
        reminderTime: updatedUser.reminder_time,
        studyReminders: updatedUser.study_reminders,
        forumNotifications: updatedUser.forum_notifications,
      },
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

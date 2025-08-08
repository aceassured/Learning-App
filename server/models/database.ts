import { Pool } from 'pg';

// Database connection
export const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'learning_app',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
});

// Database initialization
export async function initializeDatabase() {
  try {
    // Create tables if they don't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        phone VARCHAR(20) UNIQUE,
        email VARCHAR(255) UNIQUE,
        full_name VARCHAR(255) NOT NULL,
        grade VARCHAR(10) NOT NULL,
        school_name VARCHAR(255),
        selected_subjects TEXT[] NOT NULL,
        reminder_time VARCHAR(10),
        daily_questions INTEGER DEFAULT 20,
        profile_photo_url TEXT,
        study_reminders BOOLEAN DEFAULT true,
        forum_notifications BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS subjects (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS questions (
        id SERIAL PRIMARY KEY,
        subject_id INTEGER REFERENCES subjects(id),
        question_text TEXT NOT NULL,
        options JSONB NOT NULL,
        correct_answer VARCHAR(10) NOT NULL,
        explanation TEXT,
        difficulty_level INTEGER DEFAULT 1,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_quiz_sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        quiz_date DATE NOT NULL,
        questions_answered INTEGER DEFAULT 0,
        correct_answers INTEGER DEFAULT 0,
        time_taken INTEGER, -- in seconds
        completed BOOLEAN DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, quiz_date)
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_quiz_answers (
        id SERIAL PRIMARY KEY,
        session_id INTEGER REFERENCES user_quiz_sessions(id),
        question_id INTEGER REFERENCES questions(id),
        user_answer VARCHAR(10) NOT NULL,
        is_correct BOOLEAN NOT NULL,
        answered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS forum_posts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        title VARCHAR(255) NOT NULL,
        content TEXT NOT NULL,
        subject_tag VARCHAR(255),
        post_type VARCHAR(50) DEFAULT 'question', -- question, note, study_tip
        file_urls TEXT[],
        likes_count INTEGER DEFAULT 0,
        replies_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS forum_replies (
        id SERIAL PRIMARY KEY,
        post_id INTEGER REFERENCES forum_posts(id),
        user_id INTEGER REFERENCES users(id),
        content TEXT NOT NULL,
        file_urls TEXT[],
        likes_count INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Insert default subjects
    await pool.query(`
      INSERT INTO subjects (name, description) VALUES 
        ('Mathematics', 'Mathematical concepts and problem solving'),
        ('Science', 'Scientific principles and experiments'),
        ('English', 'Language arts and literature'),
        ('History', 'Historical events and analysis'),
        ('Geography', 'World geography and cultures'),
        ('Art', 'Visual and creative arts'),
        ('Music', 'Musical theory and practice'),
        ('PE', 'Physical education and health')
      ON CONFLICT (name) DO NOTHING;
    `);

    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
}

// Helper function to execute queries
export async function query(text: string, params?: any[]) {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
}

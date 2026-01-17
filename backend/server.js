const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Initialize SQLite database
const dbPath = path.join(__dirname, 'quiz.db');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database');
    initializeDatabase();
  }
});

// Initialize database tables
function initializeDatabase() {
  db.serialize(() => {
    // Create questions table
    db.run(`
      CREATE TABLE IF NOT EXISTS questions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        question_text TEXT NOT NULL,
        option_a TEXT NOT NULL,
        option_b TEXT NOT NULL,
        option_c TEXT NOT NULL,
        option_d TEXT NOT NULL,
        correct_answer TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        submitted_by TEXT
      )
    `);

    // Create daily_quiz table to track which question is today's
    db.run(`
      CREATE TABLE IF NOT EXISTS daily_quiz (
        id INTEGER PRIMARY KEY,
        date TEXT UNIQUE NOT NULL,
        question_id INTEGER NOT NULL,
        FOREIGN KEY (question_id) REFERENCES questions(id)
      )
    `);

    // Create user responses table
    db.run(`
      CREATE TABLE IF NOT EXISTS user_responses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id TEXT NOT NULL,
        date TEXT NOT NULL,
        selected_answer TEXT NOT NULL,
        is_correct INTEGER NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `);
  });
}

// Helper function to get today's date in YYYY-MM-DD format
function getTodayDate() {
  const date = new Date();
  return date.toISOString().split('T')[0];
}

// API Routes

// Get today's quiz question
app.get('/api/quiz/today', (req, res) => {
  const today = getTodayDate();

  db.get(
    `SELECT q.* FROM questions q
     JOIN daily_quiz dq ON q.id = dq.question_id
     WHERE dq.date = ?`,
    [today],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }

      if (!row) {
        // No question for today, assign a random one
        db.get(
          `SELECT * FROM questions ORDER BY RANDOM() LIMIT 1`,
          (err, randomQuestion) => {
            if (err || !randomQuestion) {
              return res.status(404).json({ error: 'No questions available' });
            }

            // Insert today's question
            db.run(
              `INSERT OR IGNORE INTO daily_quiz (date, question_id) VALUES (?, ?)`,
              [today, randomQuestion.id],
              (err) => {
                if (err) {
                  return res.status(500).json({ error: 'Database error' });
                }
                res.json(randomQuestion);
              }
            );
          }
        );
      } else {
        res.json(row);
      }
    }
  );
});

// Submit a new question
app.post('/api/questions/submit', (req, res) => {
  const { question_text, option_a, option_b, option_c, option_d, correct_answer, submitted_by } = req.body;

  // Validate input
  if (!question_text || !option_a || !option_b || !option_c || !option_d || !correct_answer) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (!['A', 'B', 'C', 'D'].includes(correct_answer)) {
    return res.status(400).json({ error: 'Correct answer must be A, B, C, or D' });
  }

  db.run(
    `INSERT INTO questions (question_text, option_a, option_b, option_c, option_d, correct_answer, submitted_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [question_text, option_a, option_b, option_c, option_d, correct_answer, submitted_by || 'Anonymous'],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.status(201).json({ id: this.lastID, message: 'Question submitted successfully' });
    }
  );
});

// Submit user response
app.post('/api/responses/submit', (req, res) => {
  const { user_id, selected_answer } = req.body;
  const today = getTodayDate();

  if (!user_id || !selected_answer) {
    return res.status(400).json({ error: 'user_id and selected_answer are required' });
  }

  // Get today's question
  db.get(
    `SELECT q.* FROM questions q
     JOIN daily_quiz dq ON q.id = dq.question_id
     WHERE dq.date = ?`,
    [today],
    (err, question) => {
      if (err || !question) {
        return res.status(404).json({ error: 'No question for today' });
      }

      const is_correct = selected_answer === question.correct_answer ? 1 : 0;

      db.run(
        `INSERT INTO user_responses (user_id, date, selected_answer, is_correct)
         VALUES (?, ?, ?, ?)`,
        [user_id, today, selected_answer, is_correct],
        function (err) {
          if (err) {
            return res.status(500).json({ error: 'Database error' });
          }
          res.json({ is_correct: is_correct === 1, correct_answer: question.correct_answer });
        }
      );
    }
  );
});

// Get leaderboard
app.get('/api/leaderboard', (req, res) => {
  db.all(
    `SELECT user_id, COUNT(*) as total_answered, SUM(is_correct) as correct_count
     FROM user_responses
     GROUP BY user_id
     ORDER BY correct_count DESC
     LIMIT 10`,
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

// Get all questions
app.get('/api/questions', (req, res) => {
  db.all(
    `SELECT id, question_text, created_at, submitted_by FROM questions ORDER BY created_at DESC`,
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: 'Database error' });
      }
      res.json(rows);
    }
  );
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

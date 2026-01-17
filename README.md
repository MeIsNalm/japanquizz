# Daily Quiz App

A full-stack application where users can answer a daily quiz question and submit new questions for the community.

## Features

- 🎯 **Daily Quiz**: One new question every day with 4 multiple choice options
- 📝 **Submit Questions**: Users can submit new questions to be added to the quiz pool
- 🏆 **Leaderboard**: Track your performance and compete with other users
- 💾 **Persistent Storage**: All questions and responses stored in SQLite database
- 🎨 **Modern UI**: Beautiful gradient design with responsive layout

## Project Structure

```
testing/
├── backend/
│   ├── server.js          # Express server with API endpoints
│   ├── quiz.db            # SQLite database (created on first run)
│   └── package.json       # Backend dependencies
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── QuizSection.js      # Daily quiz display
    │   │   ├── SubmitQuestion.js   # Question submission form
    │   │   └── Leaderboard.js      # User scores ranking
    │   ├── App.js          # Main app component
    │   ├── index.js        # React entry point
    │   └── index.css       # Global styles
    ├── public/
    │   └── index.html      # HTML template
    └── package.json        # Frontend dependencies
```

## Setup Instructions

### Prerequisites
- Node.js 14+ 
- npm or yarn

### Backend Setup

1. Navigate to the backend folder:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. In a new terminal, navigate to the frontend folder:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React app:
```bash
npm start
```

The frontend will open at `http://localhost:3000`

## API Endpoints

### Quiz
- `GET /api/quiz/today` - Get today's quiz question
- `POST /api/responses/submit` - Submit user's answer

### Questions
- `GET /api/questions` - Get all questions
- `POST /api/questions/submit` - Submit a new question

### Leaderboard
- `GET /api/leaderboard` - Get top 10 scorers

## How to Use

1. **View Daily Quiz**: The "Today's Quiz" tab shows the daily question
2. **Answer**: Select one of the 4 options and click "Submit Answer"
3. **Submit Questions**: Go to "Submit Question" tab to add new questions to the pool
4. **Check Leaderboard**: View your ranking and other users' scores in the "Leaderboard" tab

## Database Schema

### questions table
- `id`: Unique identifier
- `question_text`: The question
- `option_a`, `option_b`, `option_c`, `option_d`: Multiple choice options
- `correct_answer`: The correct option (A, B, C, or D)
- `created_at`: Timestamp
- `submitted_by`: Name of the person who submitted

### daily_quiz table
- `id`: Primary key
- `date`: Date in YYYY-MM-DD format
- `question_id`: Reference to the question for that day

### user_responses table
- `id`: Unique identifier
- `user_id`: User identifier
- `date`: Response date
- `selected_answer`: User's selected answer
- `is_correct`: Whether the answer was correct (1 or 0)
- `created_at`: Timestamp

## Default Sample Data

The app creates sample questions the first time you submit answers. To start with some questions, try submitting a few questions first!

## Notes

- Each user gets a unique ID stored in localStorage
- The same question is shown to all users on a given day
- A new random question is selected each day
- Users can only answer once per day

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './QuizSection.css';

function QuizSection({ userId }) {
  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodayQuestion();
  }, []);

  const fetchTodayQuestion = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/quiz/today');
      setQuestion(response.data);
      setSelectedAnswer(null);
      setHasAnswered(false);
      setResult(null);
    } catch (error) {
      console.error('Error fetching question:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAnswer = (answer) => {
    if (!hasAnswered) {
      setSelectedAnswer(answer);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!selectedAnswer) {
      alert('Please select an answer');
      return;
    }

    try {
      const response = await axios.post('/api/responses/submit', {
        user_id: userId,
        selected_answer: selectedAnswer,
      });

      setResult(response.data);
      setHasAnswered(true);
    } catch (error) {
      console.error('Error submitting answer:', error);
      alert('Error submitting answer');
    }
  };

  if (loading) {
    return <div className="quiz-container"><p>Loading today's question...</p></div>;
  }

  if (!question) {
    return (
      <div className="quiz-container">
        <p>No questions available yet. Submit a question to get started!</p>
      </div>
    );
  }

  const options = [
    { key: 'A', text: question.option_a },
    { key: 'B', text: question.option_b },
    { key: 'C', text: question.option_c },
    { key: 'D', text: question.option_d },
  ];

  return (
    <div className="quiz-container">
      <div className="quiz-card">
        <div className="question-section">
          <h2>Today's Question</h2>
          <p className="question-text">{question.question_text}</p>
        </div>

        <div className="options-section">
          {options.map((option) => (
            <button
              key={option.key}
              className={`option-btn ${
                selectedAnswer === option.key ? 'selected' : ''
              } ${
                hasAnswered && option.key === question.correct_answer
                  ? 'correct'
                  : ''
              } ${
                hasAnswered &&
                selectedAnswer === option.key &&
                option.key !== question.correct_answer
                  ? 'incorrect'
                  : ''
              }`}
              onClick={() => handleSelectAnswer(option.key)}
              disabled={hasAnswered}
            >
              <span className="option-label">{option.key}</span>
              <span className="option-text">{option.text}</span>
            </button>
          ))}
        </div>

        {!hasAnswered && (
          <button
            className="submit-btn"
            onClick={handleSubmitAnswer}
            disabled={!selectedAnswer}
          >
            Submit Answer
          </button>
        )}

        {hasAnswered && (
          <div className={`result-message ${result.is_correct ? 'success' : 'failure'}`}>
            {result.is_correct ? (
              <>
                <h3>✅ Correct!</h3>
                <p>Great job! You got the right answer.</p>
              </>
            ) : (
              <>
                <h3>❌ Incorrect</h3>
                <p>The correct answer is <strong>{result.correct_answer}</strong></p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default QuizSection;

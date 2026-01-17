import React, { useState } from 'react';
import axios from 'axios';
import './SubmitQuestion.css';

function SubmitQuestion() {
  const [formData, setFormData] = useState({
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: 'A',
    submitted_by: '',
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (!formData.question_text.trim()) {
      setMessage({ type: 'error', text: 'Please enter a question' });
      return;
    }

    if (
      !formData.option_a.trim() ||
      !formData.option_b.trim() ||
      !formData.option_c.trim() ||
      !formData.option_d.trim()
    ) {
      setMessage({ type: 'error', text: 'Please fill in all options' });
      return;
    }

    try {
      setLoading(true);
      await axios.post('/api/questions/submit', formData);

      setMessage({
        type: 'success',
        text: 'Question submitted successfully! 🎉',
      });

      // Reset form
      setFormData({
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: 'A',
        submitted_by: '',
      });

      // Clear message after 3 seconds
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'Error submitting question. Please try again.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="submit-container">
      <div className="submit-card">
        <h2>Submit a New Question</h2>
        <p className="subtitle">
          Your question will be available for all users to answer!
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="question_text">Question *</label>
            <textarea
              id="question_text"
              name="question_text"
              value={formData.question_text}
              onChange={handleChange}
              placeholder="Enter your question here..."
              rows="3"
            />
          </div>

          <div className="options-grid">
            {['a', 'b', 'c', 'd'].map((letter) => (
              <div key={letter} className="form-group">
                <label htmlFor={`option_${letter}`}>
                  Option {letter.toUpperCase()} *
                </label>
                <input
                  id={`option_${letter}`}
                  type="text"
                  name={`option_${letter}`}
                  value={formData[`option_${letter}`]}
                  onChange={handleChange}
                  placeholder={`Option ${letter.toUpperCase()}`}
                />
              </div>
            ))}
          </div>

          <div className="form-group">
            <label htmlFor="correct_answer">Correct Answer *</label>
            <select
              id="correct_answer"
              name="correct_answer"
              value={formData.correct_answer}
              onChange={handleChange}
            >
              <option value="A">A</option>
              <option value="B">B</option>
              <option value="C">C</option>
              <option value="D">D</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="submitted_by">Your Name (Optional)</label>
            <input
              id="submitted_by"
              type="text"
              name="submitted_by"
              value={formData.submitted_by}
              onChange={handleChange}
              placeholder="Your name or username"
            />
          </div>

          {message && (
            <div className={`message ${message.type}`}>
              {message.text}
            </div>
          )}

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Question'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SubmitQuestion;

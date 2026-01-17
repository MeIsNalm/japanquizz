import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import QuizSection from './components/QuizSection';
import SubmitQuestion from './components/SubmitQuestion';
import Leaderboard from './components/Leaderboard';

function App() {
  const [activeTab, setActiveTab] = useState('quiz');
  const [userId, setUserId] = useState(localStorage.getItem('userId') || '');

  useEffect(() => {
    if (!userId) {
      const newUserId = 'user_' + Math.random().toString(36).substr(2, 9);
      setUserId(newUserId);
      localStorage.setItem('userId', newUserId);
    }
  }, [userId]);

  return (
    <div className="App">
      <header className="app-header">
        <h1>🎯 Daily Quiz Challenge</h1>
        <p className="user-id">Your ID: {userId}</p>
      </header>

      <nav className="nav-tabs">
        <button 
          className={`tab-btn ${activeTab === 'quiz' ? 'active' : ''}`}
          onClick={() => setActiveTab('quiz')}
        >
          Today's Quiz
        </button>
        <button 
          className={`tab-btn ${activeTab === 'submit' ? 'active' : ''}`}
          onClick={() => setActiveTab('submit')}
        >
          Submit Question
        </button>
        <button 
          className={`tab-btn ${activeTab === 'leaderboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('leaderboard')}
        >
          Leaderboard
        </button>
      </nav>

      <main className="main-content">
        {activeTab === 'quiz' && <QuizSection userId={userId} />}
        {activeTab === 'submit' && <SubmitQuestion />}
        {activeTab === 'leaderboard' && <Leaderboard />}
      </main>
    </div>
  );
}

export default App;

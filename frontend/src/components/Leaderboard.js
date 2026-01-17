import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Leaderboard.css';

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/leaderboard');
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="leaderboard-container"><p>Loading leaderboard...</p></div>;
  }

  if (leaderboard.length === 0) {
    return (
      <div className="leaderboard-container">
        <p>No scores yet. Be the first to answer a question!</p>
      </div>
    );
  }

  return (
    <div className="leaderboard-container">
      <div className="leaderboard-card">
        <h2>🏆 Top Scorers</h2>
        
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>User</th>
              <th>Correct</th>
              <th>Total</th>
              <th>Score %</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((entry, index) => (
              <tr key={entry.user_id} className={`rank-${index + 1}`}>
                <td className="rank">
                  {index === 0 && '🥇'}
                  {index === 1 && '🥈'}
                  {index === 2 && '🥉'}
                  {index > 2 && `#${index + 1}`}
                </td>
                <td className="user">{entry.user_id}</td>
                <td className="correct">{entry.correct_count || 0}</td>
                <td className="total">{entry.total_answered}</td>
                <td className="percentage">
                  {entry.total_answered > 0
                    ? (
                        ((entry.correct_count || 0) / entry.total_answered) *
                        100
                      ).toFixed(1)
                    : 0}
                  %
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Leaderboard;

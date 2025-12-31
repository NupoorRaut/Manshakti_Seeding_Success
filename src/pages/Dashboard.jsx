import React, { useContext, useState, useEffect } from 'react';
import { DataContext } from '../context/AppContext';
import { calculateGrowthLevel, generateGrowthInsights, calculateImpactScore } from '../utils/aiLogic';
import translations from '../i18n';
import '../styles/dashboard.css';

const Dashboard = () => {
  const { userData, updateUserData, language } = useContext(DataContext);
  const t = translations[language] || translations.en;
  const [greeting, setGreeting] = useState('');
  const [todayTask, setTodayTask] = useState('');
  const [dailyInsight, setDailyInsight] = useState('');

  useEffect(() => {
    // Set greeting based on time
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning 🌅');
    else if (hour < 18) setGreeting('Good Afternoon ☀️');
    else setGreeting('Good Evening 🌙');

    // Generate daily insight
    setDailyInsight(generateGrowthInsights());

    // Set up today's task
    if (userData.goals.length > 0) {
      setTodayTask(`Work on: ${userData.goals[0].statement}`);
    }
  }, [userData.goals]);

  const handleMoodClick = (mood) => {
    const today = new Date().toDateString();
    const newMood = { mood, date: today };

    const updatedMoods = userData.moods.filter((m) => m.date !== today);
    updatedMoods.push(newMood);

    updateUserData({ moods: updatedMoods, lastCheckIn: new Date().toISOString() });
    alert(`${t.moodCheckIn}: ${mood} 📝`);
  };

  const growthLevel = calculateGrowthLevel(calculateImpactScore(userData));
  const smartScore = userData.goals.length > 0 ? 75 : 0;

  const getMoodColor = (mood) => {
    const moods = userData.moods.sort((a, b) => new Date(b.date) - new Date(a.date));
    if (moods.length > 0) {
      return moods[0].mood;
    }
    return 'neutral';
  };

  return (
    <div className="dashboard-container">
      {/* Welcome Section */}
      <section className="welcome-section">
        <div className="welcome-card">
          <h1 className="welcome-title">{greeting || t.welcomeBack} 🌱</h1>
          <p className="welcome-date">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          <p className="daily-insight">"{dailyInsight}"</p>
        </div>
      </section>

      {/* Metrics Grid */}
      <section className="metrics-grid">
        {/* Growth Level */}
        <div className="metric-card">
          <h3>{t.growthLevel}</h3>
          <div className="growth-display">
            <span className="growth-emoji">{growthLevel.emoji}</span>
            <span className="growth-level">{growthLevel.level}</span>
          </div>
          <p className="stage-description">{growthLevel.description}</p>
        </div>

        {/* SMART Goal Meter */}
        <div className="metric-card">
          <h3>{t.smartTitle}</h3>
          <div className="circular-progress">
            <div className="circle-progress-container">
              <svg className="circle-svg" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="#e8f5e9"
                  strokeWidth="8"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="54"
                  fill="none"
                  stroke="#4caf50"
                  strokeWidth="8"
                  strokeDasharray={`${(smartScore / 100) * 339.3} 339.3`}
                  strokeLinecap="round"
                  style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                />
              </svg>
              <span className="score-text">{smartScore}%</span>
            </div>
          </div>
          <p className="metric-subtitle">Track your goal clarity</p>
        </div>

        {/* Inner Growth Score */}
        <div className="metric-card">
          <h3>Inner Growth Score</h3>
          <div className="score-display">
            <span className="large-number">{calculateImpactScore(userData)}</span>
            <span className="score-unit">/100</span>
          </div>
          <p className="metric-subtitle">Based on consistency & effort</p>
        </div>

        {/* Consistency Streak */}
        <div className="metric-card">
          <h3>Consistency Streak</h3>
          <div className="streak-display">
            <span className="large-number">{userData.streaks}</span>
            <span className="streak-unit">days</span>
          </div>
          <p className="metric-subtitle">Keep building momentum</p>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="quick-actions">
        <div className="action-card">
          <h3>Quick Check-In</h3>
          <p>How are you feeling today?</p>
          <div className="mood-buttons">
            <button
              className={`mood-btn calm ${getMoodColor() === 'calm' ? 'active' : ''}`}
              onClick={() => handleMoodClick('calm')}
            >
              🟢 Calm
            </button>
            <button
              className={`mood-btn neutral ${getMoodColor() === 'neutral' ? 'active' : ''}`}
              onClick={() => handleMoodClick('neutral')}
            >
              🟡 Neutral
            </button>
            <button
              className={`mood-btn low ${getMoodColor() === 'low' ? 'active' : ''}`}
              onClick={() => handleMoodClick('low')}
            >
              🔵 Low
            </button>
            <button
              className={`mood-btn stressed ${getMoodColor() === 'stressed' ? 'active' : ''}`}
              onClick={() => handleMoodClick('stressed')}
            >
              🔴 Stressed
            </button>
          </div>
        </div>
      </section>

      {/* Today's Task */}
      <section className="todays-task">
        <div className="task-card">
          <h3>📋 Today's Growth Task</h3>
          <p className="task-text">{todayTask}</p>
          <a href="/#/tasks" className="btn btn-secondary">View All Tasks</a>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

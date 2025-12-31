import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from '../context/AppContext';
import { generateDailyTasks } from '../utils/aiLogic';
import translations from '../i18n';
import '../styles/tasks.css';

const DailyTasks = () => {
  const { userData, updateUserData, language } = useContext(DataContext);
  const t = translations[language] || translations.en;
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    // Generate or load tasks
    const lastGoal = userData.goals.length > 0 ? userData.goals[0] : null;
    const lastMood = userData.moods.length > 0 ? userData.moods[userData.moods.length - 1].mood : 'neutral';
    
    const generatedTasks = generateDailyTasks(lastGoal, userData.temperament, lastMood);
    setTasks(generatedTasks);
  }, [userData.goals, userData.temperament, userData.moods]);

  const handleTaskComplete = (taskId) => {
    const newCompletedTasks = [...userData.completedTasks];
    const taskDate = new Date().toDateString();
    
    if (!newCompletedTasks.find(t => t.id === taskId && t.date === taskDate)) {
      newCompletedTasks.push({ id: taskId, date: taskDate });
    }

    updateUserData({
      completedTasks: newCompletedTasks,
      streaks: calculateStreak(newCompletedTasks),
    });
  };

  const calculateStreak = (completedTasks) => {
    if (completedTasks.length === 0) return 0;

    const dates = new Set(completedTasks.map(t => t.date));
    let streak = 0;
    let currentDate = new Date();

    while (dates.has(currentDate.toDateString())) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    return streak;
  };

  const isTaskCompletedToday = (taskId) => {
    const today = new Date().toDateString();
    return userData.completedTasks.some(t => t.id === taskId && t.date === today);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'all') return true;
    if (filter === 'today') return !isTaskCompletedToday(task.id);
    if (filter === 'completed') return isTaskCompletedToday(task.id);
    return true;
  });

  return (
    <div className="tasks-container">
      <h1>📋 {t.dailyTasks}</h1>
      <p className="page-subtitle">{t.dailyTasksDesc}</p>

      {/* Filters */}
      <div className="task-filters">
        <button
          className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          {t.allTasks}
        </button>
        <button
          className={`filter-btn ${filter === 'today' ? 'active' : ''}`}
          onClick={() => setFilter('today')}
        >
          {t.pending}
        </button>
        <button
          className={`filter-btn ${filter === 'completed' ? 'active' : ''}`}
          onClick={() => setFilter('completed')}
        >
          {t.completed}
        </button>
      </div>

      {/* Tasks Grid */}
      <div className="tasks-grid">
        {filteredTasks.length > 0 ? (
          filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`task-card ${isTaskCompletedToday(task.id) ? 'completed' : ''}`}
            >
              <div className="task-header">
                <span className="task-emoji">{task.icon}</span>
                <h3>{task.title}</h3>
              </div>
              <p className="task-description">{task.description}</p>
              <div className="task-footer">
                <span className="task-duration">⏱️ {task.duration}</span>
                <button
                  className={`task-btn ${isTaskCompletedToday(task.id) ? 'completed' : ''}`}
                  onClick={() => handleTaskComplete(task.id)}
                >
                  {isTaskCompletedToday(task.id) ? `✓ ${t.done}` : t.complete}
                </button>
              </div>
            </div>
          ))
        ) : (
          <p className="empty-state">
            {filter === 'completed' ? t.noCompletedTasks : t.allTasksCompleted}
          </p>
        )}
      </div>

      {/* Roadmap Section */}
      <section className="roadmap-section">
        <h2>{t.growthRoadmap}</h2>
        <div className="roadmap">
          {userData.goals.length > 0 ? (
            <div className="roadmap-item">
              <div className="roadmap-milestone">
                <span className="milestone-icon">🌱</span>
                <h4>{t.seedPhase}</h4>
                <p>{t.seedPhaseDesc}</p>
              </div>
              <div className="roadmap-arrow">→</div>
              <div className="roadmap-milestone">
                <span className="milestone-icon">🌿</span>
                <h4>{t.sproutPhase}</h4>
                <p>{t.sproutPhaseDesc}</p>
              </div>
              <div className="roadmap-arrow">→</div>
              <div className="roadmap-milestone">
                <span className="milestone-icon">🌳</span>
                <h4>{t.growthPhase}</h4>
                <p>{t.growthPhaseDesc}</p>
              </div>
              <div className="roadmap-arrow">→</div>
              <div className="roadmap-milestone">
                <span className="milestone-icon">⚖️</span>
                <h4>{t.balancePhase}</h4>
                <p>{t.balancePhaseDesc}</p>
              </div>
            </div>
          ) : (
            <p className="empty-state">{t.createGoalRoadmap}</p>
          )}
        </div>

        {/* Progress Section */}
        <div className="progress-section">
          <h3>{t.yourProgress}</h3>
          <div className="progress-stats">
            <div className="stat">
              <span className="stat-number">{userData.completedTasks.length}</span>
              <span className="stat-label">{t.tasksCompleted}</span>
            </div>
            <div className="stat">
              <span className="stat-number">{userData.streaks}</span>
              <span className="stat-label">{t.dayStreak}</span>
            </div>
            <div className="stat">
              <span className="stat-number">{userData.goals.length}</span>
              <span className="stat-label">{t.activeGoals}</span>
            </div>
            <div className="stat">
              <span className="stat-number">{userData.badges.length}</span>
              <span className="stat-label">{t.badgesEarned}</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default DailyTasks;

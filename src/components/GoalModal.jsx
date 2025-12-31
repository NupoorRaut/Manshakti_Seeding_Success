import React, { useState } from 'react';
import '../styles/goals.css';

const GoalModal = ({ goal, onClose, onSave }) => {
  const [miniGoals, setMiniGoals] = useState(goal.miniGoals || []);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalNote, setNewGoalNote] = useState('');

  const updateMiniGoal = (idx, field, value) => {
    const copy = [...miniGoals];
    copy[idx] = { ...copy[idx], [field]: value };
    setMiniGoals(copy);
  };

  const addMiniGoal = () => {
    if (newGoalTitle.trim()) {
      setMiniGoals([...miniGoals, { id: Date.now(), title: newGoalTitle, note: newGoalNote, done: false }]);
      setNewGoalTitle('');
      setNewGoalNote('');
      setShowAddForm(false);
    }
  };

  const removeMiniGoal = (idx) => {
    const copy = [...miniGoals];
    copy.splice(idx, 1);
    setMiniGoals(copy);
  };

  const toggleDone = (idx) => {
    const copy = [...miniGoals];
    copy[idx].done = !copy[idx].done;
    setMiniGoals(copy);
  };

  const handleSave = () => {
    onSave({ ...goal, miniGoals });
    onClose();
  };

  // Calculate progress
  const totalGoals = miniGoals.length;
  const completedGoals = miniGoals.filter(m => m.done).length;
  const progressPercent = totalGoals > 0 ? (completedGoals / totalGoals) * 100 : 0;

  // Parse timeline into phases if it contains structured data
  const parseTimeline = (timeline) => {
    if (!timeline) return null;
    try {
      // Try to parse as JSON if it's structured
      const parsed = JSON.parse(timeline);
      return parsed;
    } catch {
      // If not JSON, return as text
      return { description: timeline };
    }
  };

  const timelineData = parseTimeline(goal.aiTimeline);

  return (
    <div className="goal-modal-overlay">
      <div className="goal-modal gamified-modal">
        <div className="goal-modal-header gamified-header">
          <div>
            <h3>🎯 {goal.statement}</h3>
            <div className="goal-stats">
              <span className="stat-badge">📊 {completedGoals}/{totalGoals} Completed</span>
              <span className="stat-badge">⭐ Level: {Math.floor(progressPercent / 20) + 1}</span>
            </div>
          </div>
          <button className="btn btn-secondary" onClick={onClose}>✕</button>
        </div>

        <div className="progress-container">
          <div className="progress-bar-bg">
            <div 
              className="progress-bar-fill" 
              style={{ width: `${progressPercent}%`, transition: 'width 0.3s ease' }}
            >
              <span className="progress-text">{Math.round(progressPercent)}%</span>
            </div>
          </div>
          {progressPercent === 100 && <div className="achievement-badge">🏆 GOAL COMPLETE!</div>}
        </div>

        <div className="goal-modal-body gamified-body">
          {/* Timeline Section */}
          <div className="timeline-section">
            <h4>📅 Timeline & Milestones</h4>
            {timelineData && typeof timelineData === 'object' && timelineData.phases ? (
              <div className="phases-container">
                {timelineData.phases.map((phase, idx) => (
                  <div key={idx} className="phase-card">
                    <div className="phase-header">
                      <span className="phase-number">{idx + 1}</span>
                      <h5>{phase.name || phase.title || `Phase ${idx + 1}`}</h5>
                      <span className="phase-duration">{phase.duration || phase.timeline}</span>
                    </div>
                    <p className="phase-description">{phase.description || phase.tasks}</p>
                    {phase.milestones && (
                      <ul className="phase-milestones">
                        {phase.milestones.map((m, i) => (
                          <li key={i}>✓ {m}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="timeline-text-card">
                <p>{goal.aiTimeline || 'No timeline generated yet. Create mini-goals below!'}</p>
              </div>
            )}
          </div>

          {/* Mini Goals Section */}
          <div className="mini-goals-section">
            <h4>✨ Mini Goals {totalGoals > 0 && `(${totalGoals})`}</h4>
            <div className="mini-goals-list gamified-goals">
              {miniGoals.length === 0 ? (
                <div className="empty-state">
                  <p>No mini goals yet. Create one to get started! 🚀</p>
                </div>
              ) : (
                miniGoals.map((m, idx) => (
                  <div 
                    key={m.id} 
                    className={`mini-goal-item gamified-goal ${m.done ? 'completed' : ''}`}
                  >
                    <div className="goal-checkbox-container">
                      <input 
                        type="checkbox" 
                        checked={!!m.done} 
                        onChange={() => toggleDone(idx)}
                        className="goal-checkbox"
                      />
                      <span className="goal-number">#{idx + 1}</span>
                    </div>
                    <div className="goal-content">
                      <input
                        className="mini-goal-input goal-title"
                        value={m.title}
                        onChange={(e) => updateMiniGoal(idx, 'title', e.target.value)}
                        placeholder="Mini-goal title"
                      />
                      <input
                        className="mini-goal-input goal-note"
                        value={m.note}
                        onChange={(e) => updateMiniGoal(idx, 'note', e.target.value)}
                        placeholder="Add a note or deadline..."
                      />
                    </div>
                    <button 
                      className="btn btn-danger small" 
                      onClick={() => removeMiniGoal(idx)}
                      title="Remove this goal"
                    >
                      🗑️
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Add Mini Goal Form */}
            {!showAddForm ? (
              <button 
                className="btn btn-primary btn-add-goal"
                onClick={() => setShowAddForm(true)}
              >
                ➕ Add Mini Goal
              </button>
            ) : (
              <div className="add-goal-form">
                <input
                  type="text"
                  value={newGoalTitle}
                  onChange={(e) => setNewGoalTitle(e.target.value)}
                  placeholder="Enter mini-goal title"
                  autoFocus
                  onKeyPress={(e) => e.key === 'Enter' && addMiniGoal()}
                />
                <input
                  type="text"
                  value={newGoalNote}
                  onChange={(e) => setNewGoalNote(e.target.value)}
                  placeholder="Add a note (optional)"
                  onKeyPress={(e) => e.key === 'Enter' && addMiniGoal()}
                />
                <div className="form-actions">
                  <button className="btn btn-primary" onClick={addMiniGoal}>Add</button>
                  <button className="btn btn-secondary" onClick={() => setShowAddForm(false)}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="goal-modal-footer">
          <button className="btn btn-primary btn-large" onClick={handleSave}>💾 Save Progress</button>
        </div>
      </div>
    </div>
  );
};

export default GoalModal;

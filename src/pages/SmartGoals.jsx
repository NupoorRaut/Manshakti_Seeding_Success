import React, { useState, useContext, useMemo } from 'react';
import { DataContext } from '../context/AppContext';
import { analyzeSMARTGoal } from '../utils/aiLogic';
import '../styles/goals.css';

const SmartGoals = () => {
  const { userData, updateUserData } = useContext(DataContext);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    statement: '',
    specific: '',
    measurable: '',
    achievable: '',
    relevant: '',
    timeframe: '',
  });
  const [savedGoal, setSavedGoal] = useState(null);

  // Real-time SMART analysis
  const analysis = useMemo(() => {
    return analyzeSMARTGoal(formData);
  }, [formData]);

  const getSMARTStatus = (criterion) => {
    const criteria = {
      specific: formData.specific?.trim().length > 10,
      measurable: formData.measurable?.trim().length > 10,
      achievable: !!formData.achievable,
      relevant: formData.relevant?.trim().length > 5,
      timeframe: !!formData.timeframe,
    };
    return criteria[criterion] ? 'complete' : 'incomplete';
  };

  const getRefinementTips = () => {
    const tips = {
      specific: 'Define WHO, WHAT, WHERE, WHEN, and WHY. Example: "Meditate for 10 minutes each morning to reduce anxiety"',
      measurable: 'Use numbers, percentages, or clear metrics. Example: "Complete 5 sessions per week" or "Achieve 80% consistency"',
      achievable: 'Choose a confidence level. Consider your current skills, resources, and constraints.',
      relevant: 'Connect to your values and bigger picture. Why does this matter to you personally?',
      timeframe: 'Pick a realistic deadline. Start with 1-3 months for better motivation and early wins.',
    };
    return tips;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleNextStep = () => {
    setCurrentStep((prev) => prev + 1);
  };

  const handlePrevStep = () => {
    setCurrentStep((prev) => prev - 1);
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newGoal = {
      id: Date.now(),
      ...formData,
      smartScore: analysis.score,
      createdAt: new Date().toISOString(),
    };

    updateUserData({
      goals: [...userData.goals, newGoal],
    });

    setSavedGoal(newGoal);

    // Reset form
    setFormData({
      statement: '',
      specific: '',
      measurable: '',
      achievable: '',
      relevant: '',
      timeframe: '',
    });
    setCurrentStep(1);

    setTimeout(() => setSavedGoal(null), 3000);
  };

  return (
    <div className="goals-container">
      <h1>🎯 SMART Goal Setting</h1>
      <p className="page-subtitle">Define your goal, measure it against SMART criteria, then refine it to excellence</p>

      <div className="goals-layout">
        {/* Goal Input Section */}
        <div className="goal-input-section">
          <div className="input-card">
            <h2>Build Your SMART Goal</h2>
            <form onSubmit={handleSubmit} className="goal-form">
              {/* Step Indicator */}
              <div className="step-indicator">
                {[1, 2, 3, 4, 5, 6].map((step) => (
                  <div
                    key={step}
                    className={`step ${step === currentStep ? 'active' : ''} ${step < currentStep ? 'completed' : ''}`}
                  >
                    {step}
                  </div>
                ))}
              </div>

              {/* Step 1: Goal Statement */}
              {currentStep === 1 && (
                <div className="form-step">
                  <h3>📝 What do you want to achieve?</h3>
                  <p className="step-description">Start with your raw goal in simple words</p>
                  <textarea
                    name="statement"
                    placeholder="e.g., Build emotional confidence, improve my health, learn a new skill..."
                    maxLength="200"
                    value={formData.statement}
                    onChange={handleInputChange}
                    required
                  />
                  <small>{formData.statement.length}/200</small>
                  <button 
                    type="button" 
                    className="btn btn-primary" 
                    onClick={handleNextStep}
                    disabled={!formData.statement.trim()}
                  >
                    Next
                  </button>
                </div>
              )}

              {/* Step 2: Specific */}
              {currentStep === 2 && (
                <div className="form-step">
                  <h3>🎯 Make it Specific</h3>
                  <p className="step-description">{getRefinementTips().specific}</p>
                  <input
                    type="text"
                    name="specific"
                    placeholder="Be clear about the exact outcome..."
                    value={formData.specific}
                    onChange={handleInputChange}
                    required
                  />
                  <div className="status-indicator">
                    {getSMARTStatus('specific') === 'complete' ? (
                      <span className="status-complete">✅ Specific details added</span>
                    ) : (
                      <span className="status-incomplete">❌ Add more details (min 10 characters)</span>
                    )}
                  </div>
                  <div className="button-group">
                    <button type="button" className="btn btn-primary" onClick={handleNextStep}>
                      Next
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handlePrevStep}>
                      Back
                    </button>
                  </div>
                </div>
              )}

              {/* Step 3: Measurable */}
              {currentStep === 3 && (
                <div className="form-step">
                  <h3>📊 How will you measure it?</h3>
                  <p className="step-description">{getRefinementTips().measurable}</p>
                  <input
                    type="text"
                    name="measurable"
                    placeholder="e.g., 30 min daily, 5 sessions/week, 80% consistency..."
                    value={formData.measurable}
                    onChange={handleInputChange}
                    required
                  />
                  <div className="status-indicator">
                    {getSMARTStatus('measurable') === 'complete' ? (
                      <span className="status-complete">✅ Clear metrics defined</span>
                    ) : (
                      <span className="status-incomplete">❌ Add measurable criteria</span>
                    )}
                  </div>
                  <div className="button-group">
                    <button type="button" className="btn btn-primary" onClick={handleNextStep}>
                      Next
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handlePrevStep}>
                      Back
                    </button>
                  </div>
                </div>
              )}

              {/* Step 4: Achievable */}
              {currentStep === 4 && (
                <div className="form-step">
                  <h3>💪 Is it achievable for you?</h3>
                  <p className="step-description">{getRefinementTips().achievable}</p>
                  <select
                    name="achievable"
                    value={formData.achievable}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select your confidence level</option>
                    <option value="Highly Achievable">✅ Highly Achievable - I have the skills and resources</option>
                    <option value="Moderately Achievable">🟡 Moderately Achievable - I need to develop some skills</option>
                    <option value="Challenging">⚠️ Challenging - But I'm ready to push myself</option>
                  </select>
                  <div className="status-indicator">
                    {getSMARTStatus('achievable') === 'complete' ? (
                      <span className="status-complete">✅ Confidence level set</span>
                    ) : (
                      <span className="status-incomplete">❌ Select your confidence level</span>
                    )}
                  </div>
                  <div className="button-group">
                    <button type="button" className="btn btn-primary" onClick={handleNextStep}>
                      Next
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handlePrevStep}>
                      Back
                    </button>
                  </div>
                </div>
              )}

              {/* Step 5: Relevant */}
              {currentStep === 5 && (
                <div className="form-step">
                  <h3>❤️ Why is this relevant?</h3>
                  <p className="step-description">{getRefinementTips().relevant}</p>
                  <textarea
                    name="relevant"
                    placeholder="Connect to your values and bigger life goals..."
                    maxLength="150"
                    value={formData.relevant}
                    onChange={handleInputChange}
                    required
                  />
                  <div className="status-indicator">
                    {getSMARTStatus('relevant') === 'complete' ? (
                      <span className="status-complete">✅ Purpose clarified</span>
                    ) : (
                      <span className="status-incomplete">❌ Explain why this matters</span>
                    )}
                  </div>
                  <div className="button-group">
                    <button type="button" className="btn btn-primary" onClick={handleNextStep}>
                      Next
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handlePrevStep}>
                      Back
                    </button>
                  </div>
                </div>
              )}

              {/* Step 6: Time-bound */}
              {currentStep === 6 && (
                <div className="form-step">
                  <h3>⏰ When do you want to achieve this?</h3>
                  <p className="step-description">{getRefinementTips().timeframe}</p>
                  <select
                    name="timeframe"
                    value={formData.timeframe}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select timeframe</option>
                    <option value="1 Week">1 Week</option>
                    <option value="1 Month">1 Month</option>
                    <option value="3 Months">3 Months</option>
                    <option value="6 Months">6 Months</option>
                    <option value="1 Year">1 Year</option>
                  </select>
                  <div className="status-indicator">
                    {getSMARTStatus('timeframe') === 'complete' ? (
                      <span className="status-complete">✅ Deadline set</span>
                    ) : (
                      <span className="status-incomplete">❌ Choose a timeframe</span>
                    )}
                  </div>
                  <div className="button-group">
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      disabled={analysis.score < 60}
                    >
                      {analysis.score >= 60 ? 'Save Goal' : `Score too low (${analysis.score}%)`}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={handlePrevStep}>
                      Back
                    </button>
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Real-time Analysis Section */}
        <div className="goal-analysis-section">
          <div className="analysis-card">
            <h2>📈 SMART Score Analysis</h2>
            <div className="smart-analysis">
              {/* Score Display */}
              <div className="smart-score-display">
                <span className="score-number">{analysis.score}</span>
                <span className="score-label">/100</span>
              </div>

              {/* Score Status Message */}
              <div className={`score-status ${analysis.score >= 80 ? 'excellent' : analysis.score >= 60 ? 'good' : 'needs-work'}`}>
                {analysis.score >= 80 && '✨ Excellent! Your goal is SMART-ready!'}
                {analysis.score >= 60 && analysis.score < 80 && '👍 Good progress! A few refinements needed.'}
                {analysis.score < 60 && '⚠️ Keep refining to reach 60%+ for better success!'}
              </div>

              {/* SMART Breakdown */}
              <div className="smart-breakdown">
                <h4>SMART Criteria Breakdown:</h4>
                <div className="criteria-list">
                  <div className={`criteria-item ${getSMARTStatus('specific')}`}>
                    <span className="criteria-name">Specific</span>
                    <span className="criteria-icon">
                      {getSMARTStatus('specific') === 'complete' ? '✅' : '⭕'}
                    </span>
                  </div>
                  <div className={`criteria-item ${getSMARTStatus('measurable')}`}>
                    <span className="criteria-name">Measurable</span>
                    <span className="criteria-icon">
                      {getSMARTStatus('measurable') === 'complete' ? '✅' : '⭕'}
                    </span>
                  </div>
                  <div className={`criteria-item ${getSMARTStatus('achievable')}`}>
                    <span className="criteria-name">Achievable</span>
                    <span className="criteria-icon">
                      {getSMARTStatus('achievable') === 'complete' ? '✅' : '⭕'}
                    </span>
                  </div>
                  <div className={`criteria-item ${getSMARTStatus('relevant')}`}>
                    <span className="criteria-name">Relevant</span>
                    <span className="criteria-icon">
                      {getSMARTStatus('relevant') === 'complete' ? '✅' : '⭕'}
                    </span>
                  </div>
                  <div className={`criteria-item ${getSMARTStatus('timeframe')}`}>
                    <span className="criteria-name">Time-bound</span>
                    <span className="criteria-icon">
                      {getSMARTStatus('timeframe') === 'complete' ? '✅' : '⭕'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Improvement Areas */}
              {analysis.missing.length > 0 && (
                <div className="missing-elements">
                  <h4>💡 How to Improve:</h4>
                  <ul>
                    {analysis.missing.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Success Message */}
              {analysis.score >= 80 && (
                <div className="success-badge">
                  <p>🎉 Your goal meets SMART criteria! You're ready to create it and start working towards it!</p>
                </div>
              )}

              {/* Save Confirmation */}
              {savedGoal && (
                <div className="save-confirmation">
                  <p>✅ Goal saved successfully!</p>
                  <p className="goal-saved-text">"{savedGoal.statement}"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Goals List */}
      <section className="goals-list-section">
        <h2>📚 Your Goals ({userData.goals.length})</h2>
        <div className="goals-list">
          {userData.goals.length > 0 ? (
            userData.goals.map((goal) => (
              <div key={goal.id} className="goal-item">
                <div className="goal-header">
                  <h3>{goal.statement}</h3>
                  <span className={`smart-badge ${goal.smartScore >= 80 ? 'excellent' : goal.smartScore >= 60 ? 'good' : 'needs-work'}`}>
                    {goal.smartScore}%
                  </span>
                </div>
                <div className="goal-details">
                  <p className="goal-detail">📍 <strong>Specific:</strong> {goal.specific}</p>
                  <p className="goal-detail">📏 <strong>Measure:</strong> {goal.measurable}</p>
                  <p className="goal-detail">💪 <strong>Confidence:</strong> {goal.achievable}</p>
                  <p className="goal-detail">❤️ <strong>Why:</strong> {goal.relevant}</p>
                  <p className="goal-detail">⏰ <strong>Timeline:</strong> {goal.timeframe}</p>
                </div>
                <div className="goal-footer">
                  <span className="created-date">
                    {new Date(goal.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-state">No goals yet. Create your first SMART goal above!</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default SmartGoals;

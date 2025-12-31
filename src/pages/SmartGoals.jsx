import React, { useState, useContext } from 'react';
import { DataContext } from '../context/AppContext';
import translations from '../i18n';
import GoalModal from '../components/GoalModal';
import '../styles/goals.css';

const SmartGoals = () => {
  const { userData, updateUserData } = useContext(DataContext);
  const { language, apiKey, updateApiKey } = useContext(DataContext);
  const [phase, setPhase] = useState('describe'); // 'describe', 'analyze', 'refine'
  const [formData, setFormData] = useState({
    statement: '',
    specific: '',
    measurable: '',
    achievable: '',
    relevant: '',
    timeframe: '',
  });
  const [savedGoal, setSavedGoal] = useState(null);
  const [showModalGoal, setShowModalGoal] = useState(null);
  const [isTransforming, setIsTransforming] = useState(false);

  // Rule-based SMART Goal Analyzer (analyzes the goal statement directly)
  const calculateSMARTScore = () => {
    let score = 0;
    const missing = [];
    
    // Use statement if analyzing from phase 1, otherwise use SMART fields
    const stmt = formData.statement || '';
    const specific = formData.specific || '';
    const measurable = formData.measurable || '';
    const achievable = formData.achievable || '';
    const relevant = formData.relevant || '';
    const timeframe = formData.timeframe || '';

    // Specific (20 points) - Look for action verbs and details in statement OR specific field
    const actionVerbs = ['will', 'achieve', 'complete', 'finish', 'reach', 'learn', 'practice', 'develop', 'improve', 'increase', 'reduce', 'master', 'build', 'create', 'establish'];
    const hasActionVerb = actionVerbs.some(verb => stmt.toLowerCase().includes(verb)) || specific.length > 0;
    const hasDetails = stmt.length > 20 || specific.length > 15;
    const hasSpecific = hasActionVerb && hasDetails;
    
    if (hasSpecific) {
      score += 20;
    } else {
      missing.push('Specific: Use action verbs (will, achieve, complete) and add clear details');
    }

    // Measurable (20 points) - Look for numbers, metrics, frequency
    const measurablePattern = /\d+|daily|weekly|monthly|times|hours|minutes|sessions|percent|percentage|days|months|everyday/i;
    const hasMeasurable = measurablePattern.test(stmt) || measurable.length > 0;
    
    if (hasMeasurable) {
      score += 20;
    } else {
      missing.push('Measurable: Add numbers or frequency (e.g., "3 times a week", "30 minutes")');
    }

    // Achievable (20 points) - Check if realistic level is indicated OR field is filled
    const realismKeywords = ['try', 'attempt', 'plan', 'aim', 'work towards', 'confident', 'possible', 'able'];
    const hasRealism = realismKeywords.some(kw => stmt.toLowerCase().includes(kw)) || achievable.length > 0;
    
    if (hasRealism || achievable.length > 0) {
      score += 20;
    } else {
      missing.push('Achievable: Indicate your confidence level (High/Medium/Low)');
    }

    // Relevant (20 points) - Look for WHY or reason statement OR relevant field filled
    const relevantKeywords = ['because', 'help', 'improve', 'benefit', 'important', 'matter', 'reduce', 'increase', 'better', 'health', 'happiness', 'growth','maintain','in order to'];
    const hasWhy = relevantKeywords.some(kw => stmt.toLowerCase().includes(kw)) || relevant.length > 0;
    const isLengthy = stmt.length > 30 || relevant.length > 10;
    
    if (hasWhy && isLengthy) {
      score += 20;
    } else {
      missing.push('Relevant: Explain WHY this goal matters to you (what benefit will you gain?)');
    }

    // Time-bound (20 points) - Look for timeframe mention OR timeframe field filled
    const timeframePattern = /\b(today|tomorrow|this week|next week|this month|next month|in \d+ (day|week|month|year)s?|before|by|deadline)\b/i;
    const hasTimeframe = timeframePattern.test(stmt) || timeframe.length > 0;
    
    if (hasTimeframe) {
      score += 20;
    } else {
      missing.push('Time-bound: Set a deadline (e.g., "in 1 month", "by March", "this week")');
    }

    return { score: Math.min(100, score), missing };
  };

  const analysis = calculateSMARTScore();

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

  const t = translations[language] || translations.en;

  // Build prompt to send to OpenAI to transform a raw wish into SMART fields + timeline + mini-goals
  const buildTransformPrompt = (wish, lang = 'en') => {
    const prompt = `Transform the user's wish into a SMART goal with an interactive timeline. Output ONLY a valid JSON object with these keys:
    {
      "specific": "specific details of the goal",
      "measurable": "how to measure success",
      "achievable": "confidence level (High/Medium/Low)",
      "relevant": "why this goal matters",
      "timeframe": "timeline duration",
      "timeline": {
        "description": "brief overview",
        "phases": [
          {"name": "Phase name", "duration": "duration", "description": "what happens in this phase", "milestones": ["milestone 1", "milestone 2"]}
        ]
      },
      "miniGoals": [
        {"title": "mini goal 1", "note": "how to achieve it"}
      ]
    }
    User wish (${lang}): ${wish}`;
    return prompt;
  };

  const transformWithAI = async (wish) => {
    if (!wish || !wish.trim()) return null;
    if (!apiKey) {
      alert('Please enter your OpenAI API key in the language/API section to use AI features.');
      return null;
    }

    setIsTransforming(true);
    try {
      const prompt = buildTransformPrompt(wish, language);

      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are a SMART goal coach. Always respond with valid JSON.',
            },
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 1000,
        }),
      });

      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || 'OpenAI API error');
      }

      const data = await res.json();
      // Responses API may return array in output[0].content[0].text or similar depending on model
      let text = '';
      try {
        if (data.output && data.output.length > 0) {
          // join text segments
          text = data.output.map((o) => (o.content || []).map(c => c.text || c).join('')).join('\n');
        } else if (data.output_text) {
          text = data.output_text;
        } else if (data.choices && data.choices[0] && data.choices[0].message) {
          text = data.choices[0].message.content;
        }
      } catch (e) {
        text = JSON.stringify(data);
      }

      // Attempt to extract JSON from response
      let parsed = null;
      try {
        const start = text.indexOf('{');
        const jsonText = start !== -1 ? text.slice(start) : text;
        parsed = JSON.parse(jsonText);
      } catch (e) {
        // fallback: simple heuristics
        parsed = {
          specific: '',
          measurable: '',
          achievable: '',
          relevant: '',
          timeframe: '',
          aiTimeline: text,
          miniGoals: [],
        };
      }

      setIsTransforming(false);
      return parsed;
    } catch (err) {
      setIsTransforming(false);
      console.error('AI transform error', err);
      alert('AI transform failed: ' + (err.message || err));
      return null;
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePhaseChange = (newPhase) => {
    setPhase(newPhase);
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
    setPhase('describe');

    setTimeout(() => setSavedGoal(null), 3000);
  };

  return (
    <div className="goals-container">
      <h1>🎯 SMART Goal Setting</h1>
      <p className="page-subtitle">Define your goal, measure it against SMART criteria, then refine it to excellence</p>

      <div style={{display:'flex',gap:12,alignItems:'center',marginBottom:12}}>
        <div style={{marginLeft:'auto',display:'flex',gap:8,alignItems:'center'}}>
          <input
            style={{padding:'8px 10px',borderRadius:6,border:'1px solid #ddd',width:320}}
            type="password"
            placeholder={t.apiKeyPlaceholder}
            value={apiKey||''}
            onChange={(e)=>updateApiKey(e.target.value)}
          />
        </div>
      </div>

      <div className="goals-layout">
        {/* Goal Input Section */}
        <div className="goal-input-section">
          <div className="input-card">
            <h2>Build Your SMART Goal</h2>
            <form onSubmit={handleSubmit} className="goal-form">
              {/* Phase Indicator */}
              <div className="step-indicator">
                <div
                  className={`step ${phase === 'describe' ? 'active' : ''} ${phase !== 'describe' ? 'completed' : ''}`}
                  onClick={() => handlePhaseChange('describe')}
                >
                  1
                </div>
                <div className="step-label" style={{marginRight: '20px'}}>Describe</div>
                
                <div
                  className={`step ${phase === 'analyze' ? 'active' : ''} ${phase === 'refine' ? 'completed' : ''}`}
                  onClick={() => formData.statement.trim() && handlePhaseChange('analyze')}
                >
                  2
                </div>
                <div className="step-label" style={{marginRight: '20px'}}>Analyze & AI</div>
                
                <div
                  className={`step ${phase === 'refine' ? 'active' : ''}`}
                  onClick={() => (formData.statement.trim() || formData.specific.trim()) && handlePhaseChange('refine')}
                >
                  3
                </div>
                <div className="step-label">Refine</div>
              </div>

              {/* PHASE 1: DESCRIBE YOUR WISH */}
              {phase === 'describe' && (
                <div className="form-step">
                  <h3>📝 Describe Your Wish or Goal</h3>
                  <p className="step-description">Tell us what you want to achieve in simple, honest words. No need to be perfect!</p>
                  <textarea
                    name="statement"
                    placeholder="Example: 'I want to meditate regularly to reduce anxiety and feel more peaceful'"
                    maxLength="300"
                    value={formData.statement}
                    onChange={handleInputChange}
                    required
                    style={{minHeight: '120px', fontSize: '16px'}}
                  />
                  <small>{formData.statement.length}/300</small>
                  
                  {formData.statement.trim() && (
                    <div style={{marginTop: '20px'}}>
                      <h4>✨ Real-time SMART Score: <span style={{color: analysis.score >= 60 ? '#90CAF9' : '#64B5F6'}}>{analysis.score}%</span></h4>
                      <p style={{fontSize: '14px', color: '#666'}}>
                        {analysis.score >= 80 && '🎉 Already very SMART! You can refine or create it now.'}
                        {analysis.score >= 60 && analysis.score < 80 && '👍 Good foundation! AI can help enhance it further.'}
                        {analysis.score < 60 && '💡 Needs more specifics. Proceed to AI Enhancement or Refine manually.'}
                      </p>
                    </div>
                  )}

                  <div style={{display: 'flex', gap: '12px', marginTop: '24px'}}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handlePhaseChange('analyze')}
                      disabled={!formData.statement.trim()}
                    >
                      Next: Analyze & AI Transform →
                    </button>
                  </div>
                </div>
              )}

              {/* PHASE 2: ANALYZE & AI ENHANCEMENT */}
              {phase === 'analyze' && (
                <div className="form-step">
                  <h3>🤖 AI Enhancement & Analysis</h3>
                  <p className="step-description">Let AI help transform your wish into a SMART goal, or refine it yourself</p>
                  
                  <div style={{backgroundColor: '#E3F2FD', padding: '16px', borderRadius: '8px', marginBottom: '20px'}}>
                    <h4>Your Wish:</h4>
                    <p style={{fontSize: '16px', fontStyle: 'italic'}}>{formData.statement}</p>
                    <h4 style={{marginTop: '12px'}}>Current SMART Score:</h4>
                    <div style={{display: 'flex', alignItems: 'center', gap: '12px'}}>
                      <div style={{fontSize: '32px', fontWeight: 'bold', color: analysis.score >= 60 ? '#90CAF9' : '#64B5F6'}}>
                        {analysis.score}%
                      </div>
                      <div>
                        {analysis.missing.length > 0 && (
                          <div>
                            <p style={{marginBottom: '8px'}}>Missing elements:</p>
                            <ul style={{margin: 0, paddingLeft: '20px'}}>
                              {analysis.missing.map((item, idx) => (
                                <li key={idx} style={{fontSize: '14px'}}>{item}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{display: 'flex', gap: '12px', marginBottom: '20px'}}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={async () => {
                        const result = await transformWithAI(formData.statement);
                        if (result) {
                          setFormData((prev) => ({
                            ...prev,
                            specific: result.specific || prev.specific,
                            measurable: result.measurable || prev.measurable,
                            achievable: result.achievable || prev.achievable,
                            relevant: result.relevant || prev.relevant,
                            timeframe: result.timeframe || prev.timeframe,
                          }));
                          setSavedGoal((g) => ({ ...(g || {}), aiTimeline: result.aiTimeline || result.timeline, miniGoals: result.miniGoals || [] }));
                        }
                      }}
                      disabled={isTransforming || !apiKey}
                    >
                      {isTransforming ? '🔄 Transforming...' : '✨ Use AI to Transform'}
                    </button>
                    {!apiKey && (
                      <span style={{fontSize: '12px', color: '#64B5F6', display: 'flex', alignItems: 'center'}}>
                        ⚠️ Add API key above to use AI
                      </span>
                    )}
                  </div>

                  <div style={{display: 'flex', gap: '12px'}}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => handlePhaseChange('refine')}
                    >
                      Next: Refine & Set Goal →
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handlePhaseChange('describe')}
                    >
                      ← Back
                    </button>
                  </div>
                </div>
              )}

              {/* PHASE 3: BRAINSTORM & REFINE */}
              {phase === 'refine' && (
                <div className="form-step">
                  <h3>🎯 Brainstorm & Refine Your SMART Goal</h3>
                  <p className="step-description">Edit each component to create your perfect goal. Real-time SMART score updates below!</p>

                  <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px'}}>
                    {/* Specific */}
                    <div>
                      <label style={{fontWeight: 'bold', display: 'block', marginBottom: '8px'}}>🎯 Specific</label>
                      <p style={{fontSize: '12px', color: '#666', marginBottom: '8px'}}>Define WHO, WHAT, WHERE, WHEN, WHY</p>
                      <input
                        type="text"
                        name="specific"
                        placeholder="e.g., Meditate for 10 minutes each morning to reduce anxiety"
                        value={formData.specific}
                        onChange={handleInputChange}
                        style={{width: '100%'}}
                      />
                    </div>

                    {/* Measurable */}
                    <div>
                      <label style={{fontWeight: 'bold', display: 'block', marginBottom: '8px'}}>📊 Measurable</label>
                      <p style={{fontSize: '12px', color: '#666', marginBottom: '8px'}}>Use numbers, percentages, or clear metrics</p>
                      <input
                        type="text"
                        name="measurable"
                        placeholder="e.g., 10 min daily, 7 days/week, 30 days consistency"
                        value={formData.measurable}
                        onChange={handleInputChange}
                        style={{width: '100%'}}
                      />
                    </div>

                    {/* Achievable */}
                    <div>
                      <label style={{fontWeight: 'bold', display: 'block', marginBottom: '8px'}}>💪 Achievable</label>
                      <p style={{fontSize: '12px', color: '#666', marginBottom: '8px'}}>How confident are you?</p>
                      <select
                        name="achievable"
                        value={formData.achievable}
                        onChange={handleInputChange}
                        style={{width: '100%', padding: '8px'}}
                      >
                        <option value="">Select confidence level</option>
                        <option value="Highly Achievable">✅ Highly Achievable - I have skills & resources</option>
                        <option value="Moderately Achievable">🟡 Moderately Achievable - Need to develop skills</option>
                        <option value="Challenging">⚠️ Challenging - Ready to push myself</option>
                      </select>
                    </div>

                    {/* Relevant */}
                    <div>
                      <label style={{fontWeight: 'bold', display: 'block', marginBottom: '8px'}}>❤️ Relevant</label>
                      <p style={{fontSize: '12px', color: '#666', marginBottom: '8px'}}>Why does this matter to you?</p>
                      <textarea
                        name="relevant"
                        placeholder="Connect to your values and bigger goals..."
                        maxLength="100"
                        value={formData.relevant}
                        onChange={handleInputChange}
                        style={{width: '100%', minHeight: '80px'}}
                      />
                    </div>

                    {/* Timeframe */}
                    <div>
                      <label style={{fontWeight: 'bold', display: 'block', marginBottom: '8px'}}>⏰ Time-bound</label>
                      <p style={{fontSize: '12px', color: '#666', marginBottom: '8px'}}>When do you want to achieve it?</p>
                      <select
                        name="timeframe"
                        value={formData.timeframe}
                        onChange={handleInputChange}
                        style={{width: '100%', padding: '8px'}}
                      >
                        <option value="">Select timeframe</option>
                        <option value="1 Week">1 Week</option>
                        <option value="2 Weeks">2 Weeks</option>
                        <option value="1 Month">1 Month</option>
                        <option value="3 Months">3 Months</option>
                        <option value="6 Months">6 Months</option>
                        <option value="1 Year">1 Year</option>
                      </select>
                    </div>
                  </div>

                  <div style={{display: 'flex', gap: '12px'}}>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={analysis.score < 50}
                    >
                      {analysis.score >= 50 ? '✅ Save Goal' : `Score too low (${analysis.score}%)`}
                    </button>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => handlePhaseChange('analyze')}
                    >
                      ← Back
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
              <div key={goal.id} className="goal-item" onClick={async() => {
                // on click: if AI timeline/miniGoals missing, generate via API, then open modal
                let updatedGoal = goal;
                if ((!goal.aiTimeline || !goal.miniGoals) && apiKey) {
                  const ai = await transformWithAI(goal.statement);
                  if (ai) {
                    updatedGoal = { ...goal, aiTimeline: ai.aiTimeline || ai.timeline || '', miniGoals: ai.miniGoals || [] };
                    // persist to user data
                    updateUserData({ goals: userData.goals.map(g => g.id === goal.id ? updatedGoal : g) });
                  }
                }
                setShowModalGoal(updatedGoal);
              }}>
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
      {showModalGoal && (
        <GoalModal
          goal={showModalGoal}
          onClose={() => setShowModalGoal(null)}
          onSave={(updated) => {
            // update goal in storage
            updateUserData({ goals: userData.goals.map(g => g.id === updated.id ? updated : g) });
            setShowModalGoal(null);
          }}
        />
      )}
    </div>
  );
};

export default SmartGoals;

import React, { useContext, useMemo } from 'react';
import { DataContext } from '../context/AppContext';
import translations from '../i18n';
import '../styles/impact.css';

const ImpactAnalysis = () => {
  const { userData, language } = useContext(DataContext);
  const t = translations[language] || translations.en;
  const [activeSection, setActiveSection] = React.useState('before');

  // Helper: calculate emotional balance from temperament
  function calculateEmotionalBalance() {
    if (!userData.temperament) return 50;
    const { fear = 0, rage = 0, courage = 0, peace = 0 } = userData.temperament;
    const avg = (fear + rage + courage + peace) / 4;
    const balance = 100 - Math.abs(avg - 2.5) * 20;
    return Math.max(0, Math.min(100, Math.round(balance)));
  }

  // Helper: calculate consistency from completed tasks
  function calculateConsistency() {
    if (!userData.completedTasks || userData.completedTasks.length === 0) return 0;
    const uniqueDays = new Set(userData.completedTasks.map(t => t.date)).size;
    return Math.min(100, Math.round((uniqueDays / 30) * 100));
  }

  const calculateMetrics = useMemo(() => {
    const baseline = userData.baseline || {
      goalClarity: 20,
      emotionalBalance: 50,
      consistency: 0,
    };

    const current = {
      goalClarity: userData.goals && userData.goals.length > 0 ? 75 : 20,
      emotionalBalance: calculateEmotionalBalance(),
      consistency: calculateConsistency(),
    };

    return { baseline, current };
  }, [userData]);

  const getGrowthText = (before, after) => {
    const diff = after - before;
    if (diff > 30) return '🚀 Significant improvement!';
    if (diff > 15) return '📈 Great progress!';
    if (diff > 0) return '✨ Moving forward!';
    if (diff === 0) return '→ Keep consistency!';
    return '💡 Next time will be better!';
  };

  const summaryText = () => {
    const { baseline, current } = calculateMetrics;
    const totalImprovement = (
      (current.goalClarity - baseline.goalClarity) +
      (current.emotionalBalance - baseline.emotionalBalance) +
      (current.consistency - baseline.consistency)
    ) / 3;

    if (totalImprovement > 40) {
      return 'Wow! You\'ve made extraordinary progress! Your commitment to inner growth is truly inspiring. Keep nurturing this positive momentum. 🌳✨';
    } else if (totalImprovement > 20) {
      return 'You\'re making solid progress! Your efforts in goal clarity and consistency are paying off. Stay focused and keep going! 📈💪';
    } else if (totalImprovement > 0) {
      return 'Every step counts. You\'ve begun your journey toward greater self-awareness and growth. The best is yet to come! 🌱';
    } else {
      return 'You\'re at the starting point of your transformation. Begin by setting a clear goal and committing to daily reflection. 🎯';
    }
  };

  const { baseline, current } = calculateMetrics;

  return (
    <div className="impact-container">
      <h1>📊 {t.impactAnalysis}</h1>
      <p className="page-subtitle">{t.impactAnalysisDesc}</p>

      {/* Timeline Toggle */}
      <div className="timeline-toggle">
        <button
          className={`toggle-btn ${activeSection === 'before' ? 'active' : ''}`}
          onClick={() => setActiveSection('before')}
        >
          {t.before}
        </button>
        <button
          className={`toggle-btn ${activeSection === 'after' ? 'active' : ''}`}
          onClick={() => setActiveSection('after')}
        >
          {t.after}
        </button>
        <button
          className={`toggle-btn ${activeSection === 'comparison' ? 'active' : ''}`}
          onClick={() => setActiveSection('comparison')}
        >
          {t.comparison}
        </button>
      </div>

      {/* Before Section */}
      {activeSection === 'before' && (
        <section className="impact-section">
          <h2>{t.baselineAssessment}</h2>
          <p className="section-desc">{t.startingPoint}</p>
          <div className="impact-metrics">
            <div className="impact-card">
              <h3>{t.goalClarity}</h3>
              <div className="impact-value">
                <span>{baseline.goalClarity}</span>
                <span className="value-unit">%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${baseline.goalClarity}%` }}></div>
              </div>
              <p>{t.goalClarityDesc}</p>
            </div>

            <div className="impact-card">
              <h3>{t.impactEmotionalBalance}</h3>
              <div className="impact-value">
                <span>{baseline.emotionalBalance}</span>
                <span className="value-unit">%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${baseline.emotionalBalance}%` }}></div>
              </div>
              <p>{t.emotionalEquilibrium}</p>
            </div>

            <div className="impact-card">
              <h3>{t.impactConsistency}</h3>
              <div className="impact-value">
                <span>{baseline.consistency}</span>
                <span className="value-unit">%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${baseline.consistency}%` }}></div>
              </div>
              <p>{t.commitmentLevel}</p>
            </div>
          </div>
        </section>
      )}

      {/* After Section */}
      {activeSection === 'after' && (
        <section className="impact-section">
          <h2>{t.currentProgress}</h2>
          <p className="section-desc">{t.growthJourney}</p>
          <div className="impact-metrics">
            <div className="impact-card">
              <h3>{t.goalClarity}</h3>
              <div className="impact-value">
                <span>{current.goalClarity}</span>
                <span className="value-unit">%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${current.goalClarity}%` }}></div>
              </div>
              <p>{t.goalClarityNow}</p>
            </div>

            <div className="impact-card">
              <h3>{t.impactEmotionalBalance}</h3>
              <div className="impact-value">
                <span>{current.emotionalBalance}</span>
                <span className="value-unit">%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${current.emotionalBalance}%` }}></div>
              </div>
              <p>{t.currentBalance}</p>
            </div>

            <div className="impact-card">
              <h3>{t.impactConsistency}</h3>
              <div className="impact-value">
                <span>{current.consistency}</span>
                <span className="value-unit">%</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${current.consistency}%` }}></div>
              </div>
              <p>{t.consistencyScore}</p>
            </div>
          </div>
        </section>
      )}

      {/* Comparison Section */}
      {activeSection === 'comparison' && (
        <section className="impact-section">
          <h2>{t.growthImpact}</h2>
          <p className="section-desc">{t.celebrateTransformation}</p>
          <div className="comparison-metrics">
            <div className="comparison-card">
              <h3>📈 Goal Clarity</h3>
              <div className="progress-comparison">
                <div className="before-bar">
                  <span>{baseline.goalClarity}%</span>
                </div>
                <div className="arrow">→</div>
                <div className="after-bar">
                  <span>{current.goalClarity}%</span>
                </div>
              </div>
              <p className="growth-text">{getGrowthText(baseline.goalClarity, current.goalClarity)}</p>
            </div>

            <div className="comparison-card">
              <h3>⚖️ Emotional Balance</h3>
              <div className="progress-comparison">
                <div className="before-bar">
                  <span>{baseline.emotionalBalance}%</span>
                </div>
                <div className="arrow">→</div>
                <div className="after-bar">
                  <span>{current.emotionalBalance}%</span>
                </div>
              </div>
              <p className="growth-text">{getGrowthText(baseline.emotionalBalance, current.emotionalBalance)}</p>
            </div>

            <div className="comparison-card">
              <h3>🔄 Consistency</h3>
              <div className="progress-comparison">
                <div className="before-bar">
                  <span>{baseline.consistency}%</span>
                </div>
                <div className="arrow">→</div>
                <div className="after-bar">
                  <span>{current.consistency}%</span>
                </div>
              </div>
              <p className="growth-text">{getGrowthText(baseline.consistency, current.consistency)}</p>
            </div>
          </div>

          {/* Summary */}
          <div className="impact-summary">
            <h3>📋 Your Transformation Summary</h3>
            <p className="summary-text">{summaryText()}</p>
          </div>
        </section>
      )}
    </div>
  );
};

export default ImpactAnalysis;

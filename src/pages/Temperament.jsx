import React, { useState, useContext, useEffect } from 'react';
import { DataContext } from '../context/AppContext';
import { generateTemperamentInsights } from '../utils/aiLogic';
import translations from '../i18n';
import '../styles/temperament.css';

const Temperament = () => {
  const { userData, updateUserData, language } = useContext(DataContext);
  const t = translations[language] || translations.en;
  const [temperament, setTemperament] = useState(userData.temperament);
  const [insights, setInsights] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    // Load history from localStorage
    const savedHistory = localStorage.getItem('temperamentHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
    updateInsights();
  }, []);

  const updateInsights = () => {
    const result = generateTemperamentInsights(temperament);
    setInsights(result);
  };

  const handleSliderChange = (emotion, value) => {
    const newTemperament = {
      ...temperament,
      [emotion]: parseFloat(value),
    };
    setTemperament(newTemperament);
  };

  const handleSaveAssessment = () => {
    const assessment = {
      id: Date.now(),
      ...temperament,
      date: new Date().toISOString(),
    };

    const newHistory = [assessment, ...history].slice(0, 10);
    setHistory(newHistory);
    localStorage.setItem('temperamentHistory', JSON.stringify(newHistory));

    updateUserData({
      temperament: temperament,
    });

    updateInsights();
    alert(`${t.saved} 📊`);
  };

  const drawRadarChart = () => {
    if (!insights) return null;

    const values = [
      parseInt(insights.percentages.fear),
      parseInt(insights.percentages.rage),
      parseInt(insights.percentages.courage),
      parseInt(insights.percentages.peace),
    ];

    return (
      <svg className="radar-chart" viewBox="0 0 300 300">
        {/* Grid circles */}
        <circle cx="150" cy="150" r="100" fill="none" stroke="#e8f5e9" strokeWidth="1" />
        <circle cx="150" cy="150" r="75" fill="none" stroke="#e8f5e9" strokeWidth="1" />
        <circle cx="150" cy="150" r="50" fill="none" stroke="#e8f5e9" strokeWidth="1" />
        <circle cx="150" cy="150" r="25" fill="none" stroke="#e8f5e9" strokeWidth="1" />

        {/* Axes */}
        <line x1="150" y1="50" x2="150" y2="250" stroke="#ccc" strokeWidth="1" />
        <line x1="50" y1="150" x2="250" y2="150" stroke="#ccc" strokeWidth="1" />
        <line x1="80" y1="80" x2="220" y2="220" stroke="#ccc" strokeWidth="1" />
        <line x1="220" y1="80" x2="80" y2="220" stroke="#ccc" strokeWidth="1" />

        {/* Data polygon */}
        <polygon
          points={`
            150,${150 - (values[0] / 100) * 100},
            ${150 + (values[1] / 100) * 100 * Math.cos(Math.PI / 4)},
            ${150 + (values[1] / 100) * 100 * Math.sin(Math.PI / 4)},
            ${150 + (values[2] / 100) * 100 * Math.cos(Math.PI * 1.25)},
            ${150 + (values[2] / 100) * 100 * Math.sin(Math.PI * 1.25)},
            ${150 + (values[3] / 100) * 100 * Math.cos(Math.PI * 1.75)},
            ${150 + (values[3] / 100) * 100 * Math.sin(Math.PI * 1.75)}
          `}
          fill="rgba(76, 175, 80, 0.3)"
          stroke="#4caf50"
          strokeWidth="2"
        />

        {/* Labels */}
        <text x="150" y="30" textAnchor="middle" className="radar-label">
          😨 Fear
        </text>
        <text x="270" y="155" textAnchor="start" className="radar-label">
          😠 Rage
        </text>
        <text x="150" y="280" textAnchor="middle" className="radar-label">
          💪 Courage
        </text>
        <text x="30" y="155" textAnchor="end" className="radar-label">
          ☮️ Peace
        </text>
      </svg>
    );
  };

  return (
    <div className="temperament-container">
      <h1>🧠 {t.temperamentPage}</h1>
      <p className="page-subtitle">{t.temperamentDesc}</p>

      <div className="temperament-layout">
        {/* Sliders Section */}
        <div className="sliders-section">
          <div className="slider-card">
            <div className="slider-header">
              <h3>😨 {t.fear}</h3>
              <span className="slider-value">{temperament.fear.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={temperament.fear}
              onChange={(e) => handleSliderChange('fear', e.target.value)}
              className="slider"
            />
            <div className="slider-labels">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          <div className="slider-card">
            <div className="slider-header">
              <h3>😠 {t.rage}</h3>
              <span className="slider-value">{temperament.rage.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={temperament.rage}
              onChange={(e) => handleSliderChange('rage', e.target.value)}
              className="slider"
            />
            <div className="slider-labels">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          <div className="slider-card">
            <div className="slider-header">
              <h3>💪 {t.courage}</h3>
              <span className="slider-value">{temperament.courage.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={temperament.courage}
              onChange={(e) => handleSliderChange('courage', e.target.value)}
              className="slider"
            />
            <div className="slider-labels">
              <span>Low</span>
              <span>High</span>
            </div>
          </div>

          <div className="slider-card">
            <div className="slider-header">
              <h3>☮️ {t.peace}</h3>
              <span className="slider-value">{temperament.peace.toFixed(1)}</span>
            </div>
            <input
              type="range"
              min="0"
              max="5"
              step="0.1"
              value={temperament.peace}
              onChange={(e) => handleSliderChange('peace', e.target.value)}
              className="slider"
            />
            <div className="slider-labels">
              <span>{t.lowLabel}</span>
              <span>{t.highLabel}</span>
            </div>
          </div>

          <button className="btn btn-primary" onClick={handleSaveAssessment}>
            {t.saveAssessment}
          </button>
        </div>

        {/* Analysis Section */}
        <div className="analysis-section">
          {/* Radar Chart */}
          <div className="chart-card">
            <h3>Balance Meter</h3>
            {drawRadarChart()}
          </div>

          {/* Insights */}
          <div className="insights-card">
            <h3>Your Temperament Insights</h3>
            {insights ? (
              <div className="insights-content">
                <div className="percentages">
                  <p>😨 Fear: <span>{insights.percentages.fear}%</span></p>
                  <p>😠 Rage: <span>{insights.percentages.rage}%</span></p>
                  <p>💪 Courage: <span>{insights.percentages.courage}%</span></p>
                  <p>☮️ Peace: <span>{insights.percentages.peace}%</span></p>
                </div>
                <div className="dominant">
                  <p><strong>Dominant Emotion:</strong> {insights.dominant}</p>
                </div>
                <div className="insights-list">
                  {insights.insights.map((insight, idx) => (
                    <p key={idx} className="insight-item">{insight}</p>
                  ))}
                </div>
              </div>
            ) : (
              <p className="empty-state">Adjust the sliders to see insights</p>
            )}
          </div>
        </div>
      </div>

      {/* History Section */}
      <section className="history-section">
        <h2>Assessment History</h2>
        <div className="history-grid">
          {history.length > 0 ? (
            history.map((item) => (
              <div key={item.id} className="history-item">
                <p className="history-date">
                  {new Date(item.date).toLocaleDateString()}
                </p>
                <div className="history-data">
                  <span>😨 {item.fear.toFixed(1)}</span>
                  <span>😠 {item.rage.toFixed(1)}</span>
                  <span>💪 {item.courage.toFixed(1)}</span>
                  <span>☮️ {item.peace.toFixed(1)}</span>
                </div>
              </div>
            ))
          ) : (
            <p className="empty-state">No history yet. Save your first assessment!</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default Temperament;

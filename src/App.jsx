import React, { useContext, useState, useEffect } from 'react';
import { AuthContext, DataContext } from './context/AppContext';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import SmartGoals from './pages/SmartGoals';
import Temperament from './pages/Temperament';
import DailyTasks from './pages/DailyTasks';
import ImpactAnalysis from './pages/ImpactAnalysis';
import translations from './i18n';
import './styles/globals.css';
import './styles/layout.css';

const App = () => {
  const { user, logout } = useContext(AuthContext);
  const { language, setLanguage, apiKey, updateApiKey } = useContext(DataContext);
  const [currentPage, setCurrentPage] = useState('dashboard');

  const t = translations[language] || translations.en;

  // Navigation function
  const navigateTo = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  // Handle logout
  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  // If not logged in, show auth page
  if (!user) {
    return <Auth onAuthSuccess={() => navigateTo('dashboard')} />;
  }

  // Main app with navigation
  return (
    <div className="app">
      {/* Navigation */}
      <nav className="nav-bar">
        <div className="nav-content">
          <div className="nav-logo">
            <h2>🌱 {t.seedingSuccess}</h2>
          </div>
          <ul className="nav-menu">
            <li>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('dashboard');
                }}
                className={currentPage === 'dashboard' ? 'active' : ''}
              >
                {t.dashboard}
              </a>
            </li>
            <li>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('goals');
                }}
                className={currentPage === 'goals' ? 'active' : ''}
              >
                {t.goals}
              </a>
            </li>
            <li>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('temperament');
                }}
                className={currentPage === 'temperament' ? 'active' : ''}
              >
                {t.temperament}
              </a>
            </li>
            <li>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('tasks');
                }}
                className={currentPage === 'tasks' ? 'active' : ''}
              >
                {t.tasks}
              </a>
            </li>
            <li>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('impact');
                }}
                className={currentPage === 'impact' ? 'active' : ''}
              >
                {t.impact}
              </a>
            </li>

            {/* Language Selector */}
            <li className="nav-lang-selector">
              <select value={language} onChange={(e) => setLanguage(e.target.value)} title={t.language}>
                <option value="en">English</option>
                <option value="hi">हिन्दी</option>
                <option value="mr">मराठी</option>
              </select>
            </li>

            <li>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  handleLogout();
                }}
                className="nav-logout"
              >
                {t.logout}
              </a>
            </li>
          </ul>
        </div>
      </nav>

      {/* Main Content */}
      <main className="main-container">
        {currentPage === 'dashboard' && <Dashboard />}
        {currentPage === 'goals' && <SmartGoals />}
        {currentPage === 'temperament' && <Temperament />}
        {currentPage === 'tasks' && <DailyTasks />}
        {currentPage === 'impact' && <ImpactAnalysis />}
      </main>
    </div>
  );
};

export default App;

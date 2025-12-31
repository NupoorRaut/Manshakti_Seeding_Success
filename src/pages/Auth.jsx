import React, { useState, useContext } from 'react';
import { AuthContext, DataContext } from '../context/AppContext';
import translations from '../i18n';
import '../styles/auth.css';

const Auth = ({ onAuthSuccess }) => {
  const [isSignup, setIsSignup] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');

  const { signup, login } = useContext(AuthContext);
  const { language } = useContext(DataContext);
  const t = translations[language] || translations.en;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!formData.email || !formData.password) {
      setError('Email and password are required');
      return;
    }

    if (isSignup && !formData.name) {
      setError('Name is required');
      return;
    }

    if (isSignup) {
      signup({
        id: Date.now(),
        name: formData.name,
        email: formData.email,
        createdAt: new Date().toISOString(),
      });
    } else {
      login({
        id: Date.now(),
        email: formData.email,
        createdAt: new Date().toISOString(),
      });
    }

    onAuthSuccess();
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>🌱 {t.seedingSuccess}</h1>
          <p>{isSignup ? t.signupTitle : t.loginTitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup && (
            <div className="form-group">
              <label htmlFor="name">{t.name}</label>
              <input
                type="text"
                id="name"
                name="name"
                placeholder={t.name}
                value={formData.name}
                onChange={handleChange}
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email">{t.email}</label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="your@email.com"
              value={formData.email}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">{t.password}</label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
            />
          </div>

          {error && <div className="error-message">{error}</div>}

          <button type="submit" className="btn btn-primary">
            {isSignup ? t.signup : t.login}
          </button>
        </form>

        <p className="auth-toggle">
          {isSignup ? t.haveAccount : t.noAccount}
          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup);
              setError('');
              setFormData({ name: '', email: '', password: '' });
            }}
            className="toggle-link"
          >
            {isSignup ? t.login : t.signup}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;

import React, { createContext, useState, useEffect } from 'react';

export const AuthContext = createContext();
export const DataContext = createContext();

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState({
    goals: [],
    temperament: { fear: 2.5, rage: 2.5, courage: 2.5, peace: 2.5 },
    moods: [],
    tasks: [],
    completedTasks: [],
    streaks: 0,
    growthScore: 0,
    baseline: null,
    badges: [],
    lastCheckIn: null,
  });

  // Load from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('seedingSuccess_user');
    const savedData = localStorage.getItem('seedingSuccess_data');
    
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
    if (savedData) {
      setUserData(JSON.parse(savedData));
    }
  }, []);

  // Save user data to localStorage
  const updateUserData = (newData) => {
    const updated = { ...userData, ...newData };
    setUserData(updated);
    localStorage.setItem('seedingSuccess_data', JSON.stringify(updated));
  };

  const login = (userInfo) => {
    setUser(userInfo);
    localStorage.setItem('seedingSuccess_user', JSON.stringify(userInfo));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('seedingSuccess_user');
  };

  const signup = (userInfo) => {
    setUser(userInfo);
    localStorage.setItem('seedingSuccess_user', JSON.stringify(userInfo));
    // Initialize baseline data
    updateUserData({
      baseline: {
        goalClarity: 20,
        emotionalBalance: 50,
        consistency: 0,
        createdAt: new Date().toISOString(),
      },
    });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, signup }}>
      <DataContext.Provider value={{ userData, updateUserData }}>
        {children}
      </DataContext.Provider>
    </AuthContext.Provider>
  );
};

# Setup Guide - Seeding Success App

## Quick Start Instructions

### Prerequisites
- Node.js (version 14 or higher)
- npm or yarn package manager
- A modern web browser

### Step 1: Install Dependencies

```bash
# Navigate to project directory
cd "d:\Hackathon\Manshakti Yuva Niraman\seeding-success-app_2"

# Install all required packages
npm install
```

This will install:
- React 18.2.0
- React Router DOM
- Chart.js for visualizations
- Other utilities

### Step 2: Start Development Server

```bash
# Start the development server
npm start
```

The app will open automatically in your default browser at `http://localhost:3000`

### Step 3: Create Your Account

1. You'll see the Sign Up page
2. Enter your name, email, and password
3. Click "Create Account"
4. You'll be taken to the Dashboard

### Step 4: Explore the App

**Dashboard** → View your growth metrics and daily insights
**Goals** → Create SMART goals step by step
**Temperament** → Assess your emotional nature with sliders
**Tasks** → See AI-recommended daily micro-tasks
**Impact** → Visualize your before/after progress

## Features Overview

### 🌱 Dashboard
- Personalized greeting
- Growth level (Seed → Excellence)
- SMART goal strength meter
- Consistency streak tracker
- Inner growth score
- Daily mood check-in (4 colors)
- Today's growth task

### 🎯 SMART Goals
- 6-step guided goal creation
- AI SMART validation
- SMART score (0-100%)
- Missing elements identification
- View all your goals

### 🧠 Temperament
- 4 emotion sliders (Fear, Rage, Courage, Peace)
- Real-time radar chart
- Balance meter
- Emotional insights
- History tracking

### 📋 Daily Tasks
- AI-personalized micro-tasks
- Task completion tracking
- Growth roadmap visualization
- Progress statistics

### 📊 Impact Analysis
- Before vs After metrics
- Three comparison views
- Visual growth charts
- Personalized insights

## Data Storage

All data is saved locally in your browser:
- ✅ Sign up data
- ✅ SMART goals
- ✅ Temperament assessments
- ✅ Mood check-ins
- ✅ Completed tasks
- ✅ Progress metrics

Data persists between sessions (stays even after closing browser)

## Troubleshooting

### App won't start
```bash
# Clear node modules and reinstall
rm -rf node_modules
npm install
npm start
```

### Port 3000 already in use
```bash
# Use a different port
PORT=3001 npm start
```

### Styles not loading
- Hard refresh browser: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
- Clear browser cache

### Data lost after refresh
- Check if localStorage is enabled in browser
- Try using a different browser
- Check browser's privacy/incognito mode

## Build for Production

```bash
# Create optimized production build
npm run build

# Output will be in 'build' folder
# Can be deployed to any static hosting service
```

## Development Tips

### Using React DevTools
- Install React DevTools browser extension
- Helps debug component state and props

### Check LocalStorage
- Open DevTools (F12)
- Go to Application → LocalStorage
- You can see all stored data

### Edit Styles
- CSS files are in `src/styles/`
- Changes will hot-reload automatically
- Use CSS variables for theming

### Modify AI Logic
- Edit `src/utils/aiLogic.js`
- Add your own algorithms or API calls
- The functions are modular and easy to replace

## Project Structure Quick Reference

```
src/
├── context/AppContext.jsx      ← Global state
├── pages/                       ← Page components
│   ├── Auth.jsx               
│   ├── Dashboard.jsx
│   ├── SmartGoals.jsx
│   ├── Temperament.jsx
│   ├── DailyTasks.jsx
│   └── ImpactAnalysis.jsx
├── styles/                      ← CSS files (one per page + globals)
├── utils/                       ← Helper functions & AI logic
├── App.jsx                      ← Main component
└── index.jsx                    ← React entry point
```

## Browser Compatibility

- ✅ Chrome (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)
- ⚠️ IE11 (not recommended)

## Performance Tips

1. Use Chrome DevTools Performance tab
2. Check Network tab for large assets
3. Optimize images if adding to app
4. Monitor component re-renders with React DevTools

## Next Steps After Setup

1. **Customize colors** → Edit CSS variables in `src/styles/globals.css`
2. **Change app name** → Update in navbar component and HTML title
3. **Add API integration** → Modify `src/utils/aiLogic.js` functions
4. **Deploy** → Build and upload to Vercel, Netlify, or GitHub Pages

## Support & Resources

- React Documentation: https://react.dev
- CSS Guide: https://developer.mozilla.org/en-US/docs/Web/CSS
- npm Help: https://docs.npmjs.com/

## Common Git Commands

```bash
# Initialize git (first time only)
git init

# Check status
git status

# Add all changes
git add .

# Commit changes
git commit -m "Your message"

# View history
git log
```

---

Happy coding! Remember, growth happens in small, consistent steps. 🌱✨

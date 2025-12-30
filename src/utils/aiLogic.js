// Placeholder AI logic for SMART goal analysis
export const analyzeSMARTGoal = (goalData) => {
  let score = 0;
  const missing = [];

  // Specific
  if (goalData.specific && goalData.specific.trim().length > 10) {
    score += 20;
  } else {
    missing.push('Be more specific about your goal');
  }

  // Measurable
  if (goalData.measurable && goalData.measurable.trim().length > 10) {
    score += 20;
  } else {
    missing.push('Define how you will measure success');
  }

  // Achievable
  if (goalData.achievable) {
    score += 20;
  } else {
    missing.push('Assess whether this goal is achievable');
  }

  // Relevant
  if (goalData.relevant && goalData.relevant.trim().length > 5) {
    score += 20;
  } else {
    missing.push('Connect this goal to your values');
  }

  // Time-bound
  if (goalData.timeframe) {
    score += 20;
  } else {
    missing.push('Set a clear deadline for your goal');
  }

  return { score, missing };
};

// Generate AI insights based on temperament
export const generateTemperamentInsights = (temperament) => {
  const { fear, rage, courage, peace } = temperament;
  const total = fear + rage + courage + peace;
  
  const fearPct = ((fear / total) * 100).toFixed(0);
  const ragePct = ((rage / total) * 100).toFixed(0);
  const couragePct = ((courage / total) * 100).toFixed(0);
  const peacePct = ((peace / total) * 100).toFixed(0);

  let insights = [];

  if (fearPct > 40) {
    insights.push('💡 High fear levels detected. Consider practicing grounding exercises and gradual exposure to challenges.');
  }

  if (ragePct > 40) {
    insights.push('💡 Consider channeling your intensity into purposeful action. Breathing exercises can help manage rage.');
  }

  if (couragePct > 40) {
    insights.push('✨ Your courage is strong! Use it wisely to face challenges and support others.');
  }

  if (peacePct > 40) {
    insights.push('☮️ Your peace is a strength. Share this calm with those around you.');
  }

  const balanceLevel = Math.min(fearPct, ragePct, couragePct, peacePct);
  if (balanceLevel < 15) {
    insights.push('⚖️ Work on balancing your temperament for greater emotional resilience.');
  }

  return {
    percentages: {
      fear: fearPct,
      rage: ragePct,
      courage: couragePct,
      peace: peacePct,
    },
    dominant: Math.max(fear, rage, courage, peace) === fear ? 'Fear' : 
              Math.max(fear, rage, courage, peace) === rage ? 'Rage' :
              Math.max(fear, rage, courage, peace) === courage ? 'Courage' : 'Peace',
    insights: insights.length > 0 ? insights : ['🌱 You are on a balanced path. Keep nurturing your growth.'],
  };
};

// Generate personalized daily tasks
export const generateDailyTasks = (goal, temperament, mood) => {
  return generateMoodBasedTasks(mood, goal, temperament);
};

// Generate mood-specific task recommendations
export const generateMoodBasedTasks = (mood, goal = null, temperament = null) => {
  const tasksByMood = {
    calm: [
      {
        id: `calm_1_${Date.now()}`,
        title: 'Mindful Progress Walk',
        description: 'Take a 5-min walk while thinking about your goal. Reflect on one step forward.',
        duration: '5 min',
        category: 'growth',
        icon: '🚶',
        mood: 'calm',
        difficulty: 'medium',
      },
      {
        id: `calm_2_${Date.now()}`,
        title: 'Write Your Wins',
        description: 'List 3 small wins from today or yesterday. Celebrate them!',
        duration: '3 min',
        category: 'reflection',
        icon: '✍️',
        mood: 'calm',
        difficulty: 'easy',
      },
      {
        id: `calm_3_${Date.now()}`,
        title: 'Vision Clarity',
        description: 'Spend 5 mins imagining your goal achieved. How does it feel?',
        duration: '5 min',
        category: 'goal',
        icon: '🎨',
        mood: 'calm',
        difficulty: 'medium',
      },
      {
        id: `calm_4_${Date.now()}`,
        title: 'Gratitude Moment',
        description: 'Write down 3 things you are grateful for today.',
        duration: '2 min',
        category: 'reflection',
        icon: '🙏',
        mood: 'calm',
        difficulty: 'easy',
      },
    ],
    neutral: [
      {
        id: `neutral_1_${Date.now()}`,
        title: 'Break Down Your Goal',
        description: 'Split your main goal into 3 smaller, actionable steps.',
        duration: '4 min',
        category: 'goal',
        icon: '🔨',
        mood: 'neutral',
        difficulty: 'medium',
      },
      {
        id: `neutral_2_${Date.now()}`,
        title: 'Energy Boost',
        description: 'Do 5 jumping jacks or stretch for 2 mins. Get your energy flowing.',
        duration: '2 min',
        category: 'energy',
        icon: '⚡',
        mood: 'neutral',
        difficulty: 'easy',
      },
      {
        id: `neutral_3_${Date.now()}`,
        title: 'Quick Review',
        description: 'Spend 3 mins reviewing what you accomplished so far.',
        duration: '3 min',
        category: 'reflection',
        icon: '📋',
        mood: 'neutral',
        difficulty: 'easy',
      },
      {
        id: `neutral_4_${Date.now()}`,
        title: 'One Bold Thing',
        description: 'Commit to doing one challenging action. Start small!',
        duration: '5 min',
        category: 'courage',
        icon: '🦁',
        mood: 'neutral',
        difficulty: 'hard',
      },
    ],
    low: [
      {
        id: `low_1_${Date.now()}`,
        title: 'Breathing Anchor',
        description: 'Practice 4-4-4 breathing: breathe in (4s), hold (4s), exhale (4s). Repeat 3x.',
        duration: '3 min',
        category: 'calm',
        icon: '🫁',
        mood: 'low',
        difficulty: 'easy',
      },
      {
        id: `low_2_${Date.now()}`,
        title: 'Body Scan Rest',
        description: 'Lie down for 5 mins and mentally scan from head to toe, releasing tension.',
        duration: '5 min',
        category: 'peace',
        icon: '🧘',
        mood: 'low',
        difficulty: 'easy',
      },
      {
        id: `low_3_${Date.now()}`,
        title: 'Tiny Step Forward',
        description: 'Do ONE micro-action toward your goal (1-2 mins). That\'s enough today.',
        duration: '2 min',
        category: 'goal',
        icon: '🌱',
        mood: 'low',
        difficulty: 'easy',
      },
      {
        id: `low_4_${Date.now()}`,
        title: 'Kindness Reminder',
        description: 'Send yourself a compassionate message. You\'re doing your best.',
        duration: '1 min',
        category: 'reflection',
        icon: '💖',
        mood: 'low',
        difficulty: 'easy',
      },
    ],
    stressed: [
      {
        id: `stressed_1_${Date.now()}`,
        title: 'Grounding: 5 Senses',
        description: 'Name 5 things you see, 4 you hear, 3 you touch, 2 you smell, 1 you taste.',
        duration: '3 min',
        category: 'calm',
        icon: '🌍',
        mood: 'stressed',
        difficulty: 'easy',
      },
      {
        id: `stressed_2_${Date.now()}`,
        title: 'Tension Release',
        description: 'Tense and release each muscle group (shoulders → arms → legs). 3-4 mins.',
        duration: '4 min',
        category: 'peace',
        icon: '💆',
        mood: 'stressed',
        difficulty: 'easy',
      },
      {
        id: `stressed_3_${Date.now()}`,
        title: 'Worry Dump',
        description: 'Write down everything stressing you. Then cross out what you can\'t control.',
        duration: '3 min',
        category: 'reflection',
        icon: '📝',
        mood: 'stressed',
        difficulty: 'easy',
      },
      {
        id: `stressed_4_${Date.now()}`,
        title: 'Gentle Music',
        description: 'Listen to 5 mins of calming music. No other distractions.',
        duration: '5 min',
        category: 'calm',
        icon: '🎵',
        mood: 'stressed',
        difficulty: 'easy',
      },
    ],
  };

  const moodTasks = tasksByMood[mood] || tasksByMood.neutral;

  // Add goal-specific task if goal exists
  if (goal && goal.text) {
    const goalTask = {
      id: `goal_specific_${Date.now()}`,
      title: `Work on: ${goal.text.substring(0, 30)}...`,
      description: `Take one focused step toward this goal. Even 2-3 minutes helps!`,
      duration: '3 min',
      category: 'goal',
      icon: '🎯',
      mood: mood,
      difficulty: 'medium',
    };
    return [goalTask, ...moodTasks];
  }

  return moodTasks;
};

// Generate growth insights
export const generateGrowthInsights = () => {
  const insights = [
    'Every small step counts. Keep going! 🌱',
    'Your consistency is building your strength. 💪',
    'Growth happens in quiet moments. Embrace them. ☮️',
    'You are braver than you believe. 🦁',
    'Progress over perfection. You\'re doing great! ✨',
    'Each reflection brings you closer to balance. ⚖️',
    'Your journey is unique. Celebrate your progress. 🎉',
    'Inner strength grows with practice. Keep at it. 🌱',
  ];

  return insights[Math.floor(Math.random() * insights.length)];
};

// Calculate growth level
export const calculateGrowthLevel = (score) => {
  if (score < 20) return { level: 'Seed', emoji: '🌱', description: 'Starting your journey' };
  if (score < 40) return { level: 'Sprout', emoji: '🌿', description: 'Growing your awareness' };
  if (score < 60) return { level: 'Growth', emoji: '🌳', description: 'Building momentum' };
  if (score < 80) return { level: 'Balance', emoji: '⚖️', description: 'Finding harmony' };
  return { level: 'Excellence', emoji: '✨', description: 'Mastering inner growth' };
};

// Calculate impact score
export const calculateImpactScore = (userData) => {
  let score = 0;

  if (userData.goals.length > 0) score += 10;
  if (userData.moods.length > 7) score += 15;
  if (userData.streaks > 7) score += 25;
  if (userData.completedTasks.length > 10) score += 20;
  if (userData.badges.length > 2) score += 15;

  return Math.min(score, 100);
};

// Generate badges
export const checkBadges = (userData) => {
  const badges = [];

  if (userData.goals.length >= 1) {
    badges.push({ id: 'goal-setter', name: 'Goal Setter', icon: '🎯', earned: true });
  }

  if (userData.completedTasks.length >= 5) {
    badges.push({ id: 'peace-builder', name: 'Peace Builder', icon: '☮️', earned: true });
  }

  if (userData.streaks >= 7) {
    badges.push({ id: 'consistency-champion', name: 'Consistency Champion', icon: '🏆', earned: true });
  }

  if (userData.completedTasks.length >= 20) {
    badges.push({ id: 'growth-master', name: 'Growth Master', icon: '🌳', earned: true });
  }

  return badges;
};

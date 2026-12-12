// Category palette & icon mapping (§6.2)
export const CATEGORIES = {
  fiction: {
    key: 'fiction',
    label: 'Fiction',
    gradient: ['#0F766E', '#134E4A'],
    icon: 'BookOpen',
  },
  science: {
    key: 'science',
    label: 'Science',
    gradient: ['#1D4ED8', '#1E3A8A'],
    icon: 'FlaskConical',
  },
  history: {
    key: 'history',
    label: 'History',
    gradient: ['#92400E', '#78350F'],
    icon: 'Landmark',
  },
  computing: {
    key: 'computing',
    label: 'Computing',
    gradient: ['#4338CA', '#312E81'],
    icon: 'Cpu',
  },
  islamic: {
    key: 'islamic',
    label: 'Islamic Studies',
    gradient: ['#166534', '#14532D'],
    icon: 'Moon',
  },
  urdu: {
    key: 'urdu',
    label: 'Urdu Literature',
    gradient: ['#9D174D', '#831843'],
    icon: 'Feather',
  },
  business: {
    key: 'business',
    label: 'Business',
    gradient: ['#374151', '#111827'],
    icon: 'Briefcase',
  },
  selfhelp: {
    key: 'selfhelp',
    label: 'Self-help',
    gradient: ['#A16207', '#713F12'],
    icon: 'Sparkles',
  },
};

export const CATEGORY_LIST = Object.values(CATEGORIES);

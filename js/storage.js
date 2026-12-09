/**
 * StudyRoom Pro - Unified Storage & Data Management Layer
 * Features Offline-First LocalStorage with Cloud Sync hooks for Firebase Firestore.
 */

const STORAGE_KEYS = {
  TASKS: 'studyroom_tasks_v1',
  FLASHCARDS: 'studyroom_flashcards_v1',
  NOTES: 'studyroom_notes_v1',
  DAILY_LOGS: 'studyroom_daily_logs_v1',
  STATS: 'studyroom_stats_v1',
  CONFIG: 'studyroom_config_v1',
  FIREBASE_CONFIG: 'studyroom_fb_config_v1',
  SYLLABUS: 'studyroom_syllabus_v1',
  EXAMS: 'studyroom_exams_v1',
  QUIZZES: 'studyroom_quizzes_v1',
  FORMULAS: 'studyroom_formulas_v1',
  GAMIFICATION: 'studyroom_gamification_v1',
  HEALTH: 'studyroom_health_v1',
  AI_SETTINGS: 'studyroom_ai_settings_v1'
};

// Initial Seed Data for first-time students
const DEFAULT_TASKS = [
  {
    id: 'task-1',
    title: 'পদার্থবিজ্ঞান: বল ও গতিবিদ্যার অধ্যায়ের গাণিতিক সমাধান',
    subject: 'পদার্থবিজ্ঞান',
    priority: 'high',
    est: 30,
    status: 'todo',
    createdAt: Date.now() - 3600000
  },
  {
    id: 'task-2',
    title: 'গণিত: ক্যালকুলাস ও ইন্টিগ্রেশনের সূত্রাবলি রিভিশন',
    subject: 'গণিত',
    priority: 'high',
    est: 25,
    status: 'inprogress',
    createdAt: Date.now() - 7200000
  },
  {
    id: 'task-3',
    title: 'ইংরেজি: গুরুত্বপূর্ণ ১০টি ভোকাবুলারি দিয়ে বাক্য রচনা',
    subject: 'ইংরেজি',
    priority: 'medium',
    est: 20,
    status: 'done',
    createdAt: Date.now() - 10800000,
    completedAt: Date.now() - 1800000
  }
];

const DEFAULT_FLASHCARDS = [
  {
    id: 'fc-1',
    deck: 'পদার্থবিজ্ঞান সূত্রাবলি',
    question: 'নিউটনের দ্বিতীয় গতিসূত্র ও এর সমীকরণটি কী?',
    answer: 'কোনো বস্তুর ভরবেগের পরিবর্তনের হার তার ওপর প্রযুক্ত বলের সমানুপাতিক। সমীকরণ: F = ma (বল = ভর × ত্বরণ)',
    difficulty: 'good',
    reviewCount: 2,
    nextReview: Date.now() + 86400000
  },
  {
    id: 'fc-2',
    deck: 'গণিত ও ক্যালকুলাস',
    question: 'd/dx (sin x) এবং d/dx (cos x) এর ব্যবকলন (Differentiation) মান কত?',
    answer: 'd/dx (sin x) = cos x\nd/dx (cos x) = -sin x',
    difficulty: 'easy',
    reviewCount: 3,
    nextReview: Date.now() + 172800000
  },
  {
    id: 'fc-3',
    deck: 'ইংরেজি ভোকাবুলারি',
    question: '"Resilience" শব্দের অর্থ এবং এর একটি সমার্থক শব্দ (Synonym) কী?',
    answer: 'অর্থ: স্থিতিস্থাপকতা বা কঠিন পরিস্থিতি কাটিয়ে ওঠার মানসিক দৃঢ়তা।\nSynonym: Toughness, Flexibility, Endurance.',
    difficulty: 'good',
    reviewCount: 1,
    nextReview: Date.now() + 86400000
  }
];

const DEFAULT_NOTES = [
  {
    id: 'note-1',
    title: 'ত্রিকোণমিতির মৌলিক অভেদসমূহ',
    tag: 'গণিত',
    color: 'indigo',
    content: '১. sin²θ + cos²θ = 1\n২. sec²θ - tan²θ = 1\n৩. cosec²θ - cot²θ = 1\n\nটিপস: পরীক্ষার সময় সমীকরণগুলোর চিহ্ন (+ ও -) ভালোভাবে মনে রাখতে হবে।',
    updatedAt: Date.now() - 12000000
  },
  {
    id: 'note-2',
    title: 'পোমোডোরো টেকনিক দিয়ে পড়ার নিয়ম',
    tag: 'টিপস',
    color: 'emerald',
    content: '• প্রতি ২৫ মিনিট গভীর মনযোগ সহকারে শুধু একটি বিষয় পড়ুন।\n• কোনো নোটিফিকেশন বা সোশ্যাল মিডিয়া দেখা যাবে না।\n• ৫ মিনিটের বিরতিতে জল খান ও চোখকে বিশ্রাম দিন।\n• ৪টি সেশন সম্পন্ন হলে ১৫-২০ মিনিটের লম্বা বিরতি নিন।',
    updatedAt: Date.now() - 5000000
  }
];

const DEFAULT_DAILY_LOGS = [
  {
    id: 'log-sample-1',
    date: '2026-12-09',
    submitTime: '11:28 PM',
    submittedAt: Date.now() - 86400000,
    isOnTime: true,
    slots: [
      { from: '10:00 AM', to: '01:30 PM', hours: 3.5 },
      { from: '07:30 PM', to: '10:30 PM', hours: 3.0 }
    ],
    totalStudyHours: 6.5,
    phoneHours: 1,
    phoneMinutes: 15,
    totalPhoneMinutes: 75,
    subjects: 'পদার্থবিজ্ঞান, গণিত, ইংরেজি',
    details: 'পদার্থবিজ্ঞান ৩য় অধ্যায়ের সব গাণিতিক সমস্যা সমাধান করেছি। ক্যালকুলাসের ৫টি সৃজনশীল শেষ করেছি এবং ইংরেজির ২০টি নতুন ভোকাবুলারি রিভিশন দিয়েছি।',
    phoneDistractionNote: 'সোশ্যাল মিডিয়ায় ৩০ মিনিট ও ইউটিউব রিলসে ৪৫ মিনিট নষ্ট হয়েছে।',
    rating: 4,
    tomorrowGoal: 'রসায়ন জৈব যৌগের বিক্রিয়া ও জীববিজ্ঞানের চিত্র অঙ্কন।'
  }
];

const DEFAULT_SYLLABUS = {
  'পদার্থবিজ্ঞান': [
    { id: 'ch-p1', title: 'অধ্যায় ১: ভৌত জগৎ ও পরিমাপ', completed: true },
    { id: 'ch-p2', title: 'অধ্যায় ২: ভেক্টর ও দিক রাশি', completed: true },
    { id: 'ch-p3', title: 'অধ্যায় ৩: গতিবিদ্যা (গতির সমীকরণ ও প্রক্ষেপক)', completed: false },
    { id: 'ch-p4', title: 'অধ্যায় ৪: নিউটনিয়ান বলবিদ্যা ও ঘর্ষণ', completed: false },
    { id: 'ch-p5', title: 'অধ্যায় ৫: কাজ, শক্তি ও ক্ষমতা', completed: false }
  ],
  'উচ্চতর গণিত': [
    { id: 'ch-m1', title: 'অধ্যায় ১: ম্যাট্রিক্স ও নির্ণায়ক', completed: true },
    { id: 'ch-m2', title: 'অধ্যায় ২: ভেক্টর জ্যামিতি', completed: false },
    { id: 'ch-m3', title: 'অধ্যায় ৯: অন্তরীকরণ (Differentiation & Calculus)', completed: false },
    { id: 'ch-m4', title: 'অধ্যায় ১০: যোগজীকরণ (Integration)', completed: false }
  ],
  'রসায়ন': [
    { id: 'ch-c1', title: 'অধ্যায় ২: গুণগত রসায়ন (কোয়ান্টাম সংখ্যা ও বর্ণালী)', completed: true },
    { id: 'ch-c2', title: 'অধ্যায় ৩: মৌলের পর্যায়বৃত্ত ধর্ম ও বন্ধন', completed: false },
    { id: 'ch-c3', title: 'অধ্যায় ৪: রাসায়নিক পরিবর্তন ও সাম্যাবস্থা', completed: false },
    { id: 'ch-c4', title: '২য় পত্র অধ্যায় ২: জৈব রসায়ন (Organic Chemistry)', completed: false }
  ],
  'ইংরেজি ও আইসিটি': [
    { id: 'ch-e1', title: 'English: Right form of verbs & Preposition', completed: true },
    { id: 'ch-e2', title: 'ICT: সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস', completed: false },
    { id: 'ch-e3', title: 'ICT: ওয়েব ডিজাইন পরিচিতি ও HTML', completed: false }
  ]
};

const DEFAULT_EXAMS = [
  {
    id: 'exam-1',
    title: 'ফাইনাল মডেল টেস্ট / HSC এক্সাম',
    subject: 'সকল বিষয়',
    date: '2026-12-25',
    targetScore: 'A+ (GPA 5.00)'
  },
  {
    id: 'exam-2',
    title: 'পদার্থবিজ্ঞান ১ম পত্র মান যাচাই পরীক্ষা',
    subject: 'পদার্থবিজ্ঞান',
    date: '2026-12-18',
    targetScore: '৯০+ নম্বর'
  }
];

const DEFAULT_QUIZZES = [
  {
    id: 'quiz-1',
    subject: 'পদার্থবিজ্ঞান',
    question: 'কোনো বস্তুর ভরবেগের পরিবর্তনের হার তার ওপর প্রযুক্ত কিসের সমানুপাতিক?',
    options: ['প্রযুক্ত বল (Force)', 'বেগ (Velocity)', 'ত্বরণ (Acceleration)', 'কাজ (Work)'],
    correctIndex: 0,
    explanation: 'নিউটনের ২য় সূত্রানুসারে, F = dp/dt = ma।'
  },
  {
    id: 'quiz-2',
    subject: 'গণিত',
    question: 'd/dx (e^(2x)) এর ব্যবকলন মান কোনটি?',
    options: ['2e^(2x)', 'e^(2x)', '2x·e^(2x)', '½e^(2x)'],
    correctIndex: 0,
    explanation: 'চেইন রুল অনুযায়ী d/dx (e^(ax)) = a·e^(ax)।'
  },
  {
    id: 'quiz-3',
    subject: 'রসায়ন',
    question: '১ মোল যেকোনো গ্যাসে বিদ্যমান পরমাণু বা অণুর সংখ্যা (অ্যাভোগাড্রো সংখ্যা) কত?',
    options: ['6.023 × 10²³', '3.1416 × 10⁸', '9.8 × 10²', '1.6 × 10⁻¹⁹'],
    correctIndex: 0,
    explanation: 'অ্যাভোগাড্রো সংখ্যা N_A = 6.023 × 10²³ mol⁻¹।'
  },
  {
    id: 'quiz-4',
    subject: 'আইসিটি',
    question: 'এইচটিএমএল (HTML) এর পূর্ণাঙ্গ রূপ কী?',
    options: ['HyperText Markup Language', 'High Text Modern Language', 'Hyperlinks Text Machine Language', 'Home Tool Markup Language'],
    correctIndex: 0,
    explanation: 'HTML = HyperText Markup Language, যা ওয়েবপেজের মূল কাঠামো।'
  },
  {
    id: 'quiz-5',
    subject: 'ইংরেজি',
    question: 'What is the synonym of the word "Diligent"?',
    options: ['Hardworking / Industrious', 'Lazy / Inactive', 'Careless', 'Arrogant'],
    correctIndex: 0,
    explanation: 'Diligent অর্থ পরিশ্রমী বা একনিষ্ঠ (Hardworking)।'
  }
];

const DEFAULT_FORMULAS = [
  {
    id: 'f-1',
    subject: 'পদার্থবিজ্ঞান',
    category: 'গতিবিদ্যা ও নিউটনিয়ান বলবিদ্যা',
    title: 'গতির সমীকরণ ও বল',
    formula: 'v = u + at\ns = ut + ½at²\nv² = u² + 2as\nF = ma',
    note: 'সুষম ত্বরণে চলমান বস্তুর ক্ষেত্রে প্রযোজ্য'
  },
  {
    id: 'f-2',
    subject: 'পদার্থবিজ্ঞান',
    category: 'কাজ, ক্ষমতা ও শক্তি',
    title: 'শক্তি ও ক্ষমতার পরিমাপ',
    formula: 'W = F·s·cosθ\nEk = ½mv²\nEp = mgh\nP = W/t = F·v',
    note: 'কাজের একক জুল (J), ক্ষমতার একক ওয়াট (W)'
  },
  {
    id: 'f-3',
    subject: 'গণিত',
    category: 'ক্যালকুলাস (Differentiation)',
    title: 'মৌলিক অন্তরীকরণ সূত্রাবলি',
    formula: 'd/dx (xⁿ) = n·xⁿ⁻¹\nd/dx (sin x) = cos x\nd/dx (cos x) = -sin x\nd/dx (ln x) = 1/x\nd/dx (eˣ) = eˣ',
    note: 'গুণন সূত্র: d/dx(uv) = u(dv/dx) + v(du/dx)'
  },
  {
    id: 'f-4',
    subject: 'গণিত',
    category: 'ক্যালকুলাস (Integration)',
    title: 'মৌলিক যোগজীকরণ সূত্রাবলি',
    formula: '∫ xⁿ dx = (xⁿ⁺¹)/(n+1) + C\n∫ (1/x) dx = ln|x| + C\n∫ eˣ dx = eˣ + C\n∫ cos x dx = sin x + C',
    note: 'অনির্দিষ্ট যোগজে ধ্রুবক (+ C) লিখতে ভুলবেন না'
  },
  {
    id: 'f-5',
    subject: 'রসায়ন',
    category: 'গ্যাস সূত্র ও রাসায়নিক গণনা',
    title: 'আদর্শ গ্যাস সমীকরণ ও দ্রবণ',
    formula: 'PV = nRT = (w/M)·RT\nS = (w × 1000) / (M × V_ml)\npH = -log₁₀[H⁺]',
    note: 'R = 0.0821 L·atm·mol⁻¹·K⁻¹ অথবা 8.314 J·mol⁻¹·K⁻¹'
  }
];

const BADGE_DEFINITIONS = [
  { id: 'first_step', icon: '🌱', name: 'প্রথম পদচিহ্ন', desc: 'প্রথম স্টাডি সেশন সম্পন্ন করেছেন', reqXP: 50 },
  { id: 'ontime_owl', icon: '🦉', name: 'নাইট আউল অন-টাইম', desc: 'রাত ১১-১২টার মধ্যে সময়মতো লগ জমা', reqXP: 100 },
  { id: 'streak_3', icon: '🔥', name: 'ধারাবাহিক সাধক', desc: 'টানা ৩ দিন নিয়মিত পড়ার রেকর্ড', reqXP: 250 },
  { id: 'streak_7', icon: '⚡', name: 'অপরাজেয় শিক্ষার্থী', desc: 'টানা ৭ দিনের স্ট্রিক অর্জন', reqXP: 500 },
  { id: 'quiz_ace', icon: '🎯', name: 'কুইজ মাস্টার', desc: 'মডেল টেস্টে শতভাগ সঠিক উত্তর', reqXP: 150 },
  { id: 'water_champ', icon: '💧', name: 'সুস্থ দেহ সুস্থ মন', desc: 'সারাদিনে ৮ গ্লাস পানির লক্ষ্য পূরণ', reqXP: 80 },
  { id: 'syllabus_hero', icon: '📚', name: 'সিলেবাস চ্যাম্পিয়ন', desc: 'সিলেবাসের ৫টি অধ্যায় সম্পন্ন', reqXP: 300 }
];

const DEFAULT_GAMIFICATION = {
  xp: 120,
  level: 1,
  levelTitle: 'শিক্ষানবিস (Novice Scholar)',
  badges: ['first_step']
};

const DEFAULT_HEALTH = {
  waterCount: 3,
  waterGoal: 8,
  lastWaterDate: null,
  eyeBreaksCount: 0
};

class StudyStorage {
  constructor() {
    this.tasks = this.load(STORAGE_KEYS.TASKS, DEFAULT_TASKS);
    this.flashcards = this.load(STORAGE_KEYS.FLASHCARDS, DEFAULT_FLASHCARDS);
    this.notes = this.load(STORAGE_KEYS.NOTES, DEFAULT_NOTES);
    this.dailyLogs = this.load(STORAGE_KEYS.DAILY_LOGS, DEFAULT_DAILY_LOGS);
    this.stats = this.load(STORAGE_KEYS.STATS, this._getDefaultStats());
    this.config = this.load(STORAGE_KEYS.CONFIG, {
      focusMin: 25,
      shortMin: 5,
      longMin: 15
    });
    this.syllabus = this.load(STORAGE_KEYS.SYLLABUS, DEFAULT_SYLLABUS);
    this.exams = this.load(STORAGE_KEYS.EXAMS, DEFAULT_EXAMS);
    this.quizzes = this.load(STORAGE_KEYS.QUIZZES, DEFAULT_QUIZZES);
    this.formulas = this.load(STORAGE_KEYS.FORMULAS, DEFAULT_FORMULAS);
    this.gamification = this.load(STORAGE_KEYS.GAMIFICATION, DEFAULT_GAMIFICATION);
    this.health = this.load(STORAGE_KEYS.HEALTH, DEFAULT_HEALTH);
    this.aiSettings = this.load(STORAGE_KEYS.AI_SETTINGS, { apiKey: '', model: 'gemini-1.5-flash', chatHistory: [] });

    this._verifyDailyStreak();
    this._verifyDailyHealth();
  }

  _verifyDailyHealth() {
    const today = this.getTodayDateString();
    if (this.health.lastWaterDate !== today) {
      this.health.waterCount = 0;
      this.health.lastWaterDate = today;
      this.save(STORAGE_KEYS.HEALTH, this.health);
    }
  }

  _getDefaultStats() {
    const todayStr = this.getTodayDateString();
    return {
      studyMinutesToday: 0,
      streakDays: 1,
      lastStudyDate: todayStr,
      totalSessions: 0,
      weeklyHistory: {
        [todayStr]: 0
      }
    };
  }

  getTodayDateString() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  _verifyDailyStreak() {
    const today = this.getTodayDateString();
    if (!this.stats.lastStudyDate) {
      this.stats.lastStudyDate = today;
      this.stats.streakDays = 1;
      this.saveStats();
      return;
    }

    if (this.stats.lastStudyDate !== today) {
      const last = new Date(this.stats.lastStudyDate);
      const cur = new Date(today);
      const diffDays = Math.round((cur - last) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        // Consecutive day
        this.stats.studyMinutesToday = 0;
      } else if (diffDays > 1) {
        // Missed a day
        this.stats.streakDays = 0;
        this.stats.studyMinutesToday = 0;
      }
      this.stats.lastStudyDate = today;
      if (!this.stats.weeklyHistory) this.stats.weeklyHistory = {};
      if (!this.stats.weeklyHistory[today]) this.stats.weeklyHistory[today] = 0;
      this.saveStats();
    }
  }

  load(key, fallback) {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : fallback;
    } catch (e) {
      console.error(`Failed to load ${key}`, e);
      return fallback;
    }
  }

  save(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      this.notifyCloudSync(key, data);
    } catch (e) {
      console.error(`Failed to save ${key}`, e);
    }
  }

  notifyCloudSync(key, data) {
    // Dispatched for Firebase background sync if active
    if (window.firebaseSync && typeof window.firebaseSync.onLocalDataUpdate === 'function') {
      window.firebaseSync.onLocalDataUpdate(key, data);
    }
  }

  // Task Operations
  getTasks() {
    return this.tasks;
  }

  addTask(task) {
    const newTask = {
      id: 'task_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      title: task.title,
      subject: task.subject || 'সাধারণ',
      priority: task.priority || 'medium',
      est: parseInt(task.est, 10) || 25,
      status: 'todo',
      createdAt: Date.now()
    };
    this.tasks.unshift(newTask);
    this.save(STORAGE_KEYS.TASKS, this.tasks);
    return newTask;
  }

  updateTaskStatus(taskId, status) {
    const t = this.tasks.find(x => x.id === taskId);
    if (t) {
      t.status = status;
      if (status === 'done') {
        t.completedAt = Date.now();
      }
      this.save(STORAGE_KEYS.TASKS, this.tasks);
    }
    return t;
  }

  deleteTask(taskId) {
    this.tasks = this.tasks.filter(x => x.id !== taskId);
    this.save(STORAGE_KEYS.TASKS, this.tasks);
  }

  // Flashcard Operations
  getFlashcards() {
    return this.flashcards;
  }

  addFlashcard(fc) {
    const newCard = {
      id: 'fc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      deck: fc.deck || 'সাধারণ ডেক',
      question: fc.question,
      answer: fc.answer,
      difficulty: 'good',
      reviewCount: 0,
      nextReview: Date.now()
    };
    this.flashcards.push(newCard);
    this.save(STORAGE_KEYS.FLASHCARDS, this.flashcards);
    return newCard;
  }

  deleteFlashcard(cardId) {
    this.flashcards = this.flashcards.filter(x => x.id !== cardId);
    this.save(STORAGE_KEYS.FLASHCARDS, this.flashcards);
  }

  updateFlashcardScore(cardId, difficulty) {
    const card = this.flashcards.find(x => x.id === cardId);
    if (card) {
      card.difficulty = difficulty;
      card.reviewCount = (card.reviewCount || 0) + 1;
      // Spaced repetition interval calculator
      const multipliers = { hard: 0.5, good: 1.5, easy: 3 };
      const hours = Math.round(24 * (multipliers[difficulty] || 1) * card.reviewCount);
      card.nextReview = Date.now() + hours * 3600000;
      this.save(STORAGE_KEYS.FLASHCARDS, this.flashcards);
    }
  }

  // Note Operations
  getNotes() {
    return this.notes;
  }

  addNote(note) {
    const newNote = {
      id: 'note_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      title: note.title,
      content: note.content,
      tag: note.tag || 'সাধারণ',
      color: note.color || 'indigo',
      updatedAt: Date.now()
    };
    this.notes.unshift(newNote);
    this.save(STORAGE_KEYS.NOTES, this.notes);
    return newNote;
  }

  deleteNote(noteId) {
    this.notes = this.notes.filter(x => x.id !== noteId);
    this.save(STORAGE_KEYS.NOTES, this.notes);
  }

  // Daily Accountability & Log Operations
  getDailyLogs() {
    return this.dailyLogs.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  getDailyLogByDate(dateStr) {
    return this.dailyLogs.find(l => l.date === dateStr);
  }

  isSubmittedToday() {
    const today = this.getTodayDateString();
    return this.dailyLogs.some(l => l.date === today);
  }

  saveDailyLog(logData) {
    const existingIndex = this.dailyLogs.findIndex(l => l.date === logData.date);
    const now = new Date();
    const hours = now.getHours();
    const isOnTime = (hours === 23); // Between 11:00 PM and 11:59:59 PM
    const submitTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });

    const newLog = {
      id: logData.id || ('log_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4)),
      date: logData.date || this.getTodayDateString(),
      submitTime: logData.submitTime || submitTime,
      submittedAt: logData.submittedAt || Date.now(),
      isOnTime: typeof logData.isOnTime === 'boolean' ? logData.isOnTime : isOnTime,
      slots: logData.slots || [],
      totalStudyHours: parseFloat(logData.totalStudyHours) || 0,
      phoneHours: parseInt(logData.phoneHours, 10) || 0,
      phoneMinutes: parseInt(logData.phoneMinutes, 10) || 0,
      totalPhoneMinutes: ((parseInt(logData.phoneHours, 10) || 0) * 60) + (parseInt(logData.phoneMinutes, 10) || 0),
      subjects: logData.subjects || '',
      details: logData.details || '',
      phoneDistractionNote: logData.phoneDistractionNote || '',
      rating: parseInt(logData.rating, 10) || 3,
      tomorrowGoal: logData.tomorrowGoal || ''
    };

    if (existingIndex >= 0) {
      this.dailyLogs[existingIndex] = newLog;
    } else {
      this.dailyLogs.unshift(newLog);
    }

    this.save(STORAGE_KEYS.DAILY_LOGS, this.dailyLogs);
    return newLog;
  }

  deleteDailyLog(logId) {
    this.dailyLogs = this.dailyLogs.filter(l => l.id !== logId);
    this.save(STORAGE_KEYS.DAILY_LOGS, this.dailyLogs);
  }

  getStudyVsPhoneHistory(limitDays = 7) {
    const logs = this.getDailyLogs().slice(0, limitDays).reverse();
    return logs.map(l => ({
      date: l.date,
      studyHours: l.totalStudyHours,
      phoneHours: Math.round((l.totalPhoneMinutes / 60) * 10) / 10
    }));
  }

  // Analytics & Stats Operations
  logCompletedSession(minutes) {
    const today = this.getTodayDateString();
    this.stats.studyMinutesToday = (this.stats.studyMinutesToday || 0) + minutes;
    this.stats.totalSessions = (this.stats.totalSessions || 0) + 1;

    if (!this.stats.weeklyHistory) {
      this.stats.weeklyHistory = {};
    }
    this.stats.weeklyHistory[today] = (this.stats.weeklyHistory[today] || 0) + minutes;

    // Ensure streak is maintained
    if (this.stats.studyMinutesToday >= 15 && this.stats.streakDays === 0) {
      this.stats.streakDays = 1;
    }

    this.saveStats();
  }

  saveStats() {
    this.save(STORAGE_KEYS.STATS, this.stats);
  }

  getWeeklyData() {
    const days = [];
    const labels = [];
    const minutes = [];
    const dayNames = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const str = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push(str);
      labels.push(dayNames[d.getDay()]);
      minutes.push((this.stats.weeklyHistory && this.stats.weeklyHistory[str]) || 0);
    }

    return { days, labels, minutes };
  }

  // Export full backup
  exportJSON() {
    const backup = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      tasks: this.tasks,
      flashcards: this.flashcards,
      notes: this.notes,
      dailyLogs: this.dailyLogs,
      stats: this.stats
    };
    return JSON.stringify(backup, null, 2);
  }

  // Bulk replace from Firebase cloud sync
  applyCloudData(cloudData) {
    if (cloudData.tasks) {
      this.tasks = cloudData.tasks;
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(this.tasks));
    }
    if (cloudData.flashcards) {
      this.flashcards = cloudData.flashcards;
      localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(this.flashcards));
    }
    if (cloudData.notes) {
      this.notes = cloudData.notes;
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(this.notes));
    }
    if (cloudData.dailyLogs) {
      this.dailyLogs = cloudData.dailyLogs;
      localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(this.dailyLogs));
    }
    if (cloudData.stats) {
      this.stats = cloudData.stats;
      localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(this.stats));
    }
    if (cloudData.syllabus) {
      this.syllabus = cloudData.syllabus;
      localStorage.setItem(STORAGE_KEYS.SYLLABUS, JSON.stringify(this.syllabus));
    }
    if (cloudData.exams) {
      this.exams = cloudData.exams;
      localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(this.exams));
    }
    if (cloudData.quizzes) {
      this.quizzes = cloudData.quizzes;
      localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(this.quizzes));
    }
    if (cloudData.formulas) {
      this.formulas = cloudData.formulas;
      localStorage.setItem(STORAGE_KEYS.FORMULAS, JSON.stringify(this.formulas));
    }
    if (cloudData.gamification) {
      this.gamification = cloudData.gamification;
      localStorage.setItem(STORAGE_KEYS.GAMIFICATION, JSON.stringify(this.gamification));
    }
    if (cloudData.health) {
      this.health = cloudData.health;
      localStorage.setItem(STORAGE_KEYS.HEALTH, JSON.stringify(this.health));
    }
  }

  // Save all in-memory datasets to localStorage
  saveAll() {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(this.tasks));
    localStorage.setItem(STORAGE_KEYS.FLASHCARDS, JSON.stringify(this.flashcards));
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(this.notes));
    localStorage.setItem(STORAGE_KEYS.DAILY_LOGS, JSON.stringify(this.dailyLogs));
    localStorage.setItem(STORAGE_KEYS.STATS, JSON.stringify(this.stats));
    localStorage.setItem(STORAGE_KEYS.SYLLABUS, JSON.stringify(this.syllabus));
    localStorage.setItem(STORAGE_KEYS.EXAMS, JSON.stringify(this.exams));
    localStorage.setItem(STORAGE_KEYS.QUIZZES, JSON.stringify(this.quizzes));
    localStorage.setItem(STORAGE_KEYS.FORMULAS, JSON.stringify(this.formulas));
    localStorage.setItem(STORAGE_KEYS.GAMIFICATION, JSON.stringify(this.gamification));
    localStorage.setItem(STORAGE_KEYS.HEALTH, JSON.stringify(this.health));
  }

  // Get full structured state for cloud persistence
  getAllData() {
    return {
      tasks: this.tasks || [],
      flashcards: this.flashcards || [],
      notes: this.notes || [],
      dailyLogs: this.dailyLogs || [],
      stats: this.stats || this._getDefaultStats(),
      syllabus: this.syllabus || {},
      exams: this.exams || [],
      quizzes: this.quizzes || DEFAULT_QUIZZES,
      formulas: this.formulas || DEFAULT_FORMULAS,
      gamification: this.gamification || DEFAULT_GAMIFICATION,
      health: this.health || DEFAULT_HEALTH,
      lastSyncedAt: Date.now()
    };
  }

  // Initialize a pristine, isolated study room for a brand new account
  initFreshUserData(user = null) {
    const todayStr = this.getTodayDateString();
    const displayName = user ? (user.displayName || user.email?.split('@')[0] || 'শিক্ষার্থী') : 'শিক্ষার্থী';
    
    this.tasks = [
      {
        id: 'task-init-1',
        title: `স্বাগতম ${displayName}! আপনার প্রথম টাস্ক যোগ করুন`,
        subject: 'সাধারণ',
        priority: 'high',
        est: 25,
        status: 'todo',
        createdAt: Date.now()
      }
    ];
    this.flashcards = [
      {
        id: 'fc-init-1',
        deck: 'প্রথম ডেক',
        question: 'কার্ড ফ্লিপ করবেন কীভাবে?',
        answer: 'কার্ডের যেকোনো স্থানে ক্লিক বা ট্যাপ করলেই অপর পিঠের উত্তর দেখা যাবে!',
        difficulty: 'good',
        reviewCount: 0,
        nextReview: Date.now() + 86400000
      }
    ];
    this.notes = [
      {
        id: 'note-init-1',
        title: 'স্টাডি রুমে স্বাগতম! 🎯',
        tag: 'গাইড',
        color: 'indigo',
        content: '১. প্রতিদিন রাত ১১টা থেকে ১২টার মধ্যে দৈনিক হিসাব খাতা জমা দিন।\n২. পোমোডোরো টাইমার ও ব্যাকগ্রাউন্ড সাউন্ড দিয়ে একটানা মনোযোগ ধরে রাখুন।\n৩. সিলেবাসে নিজের বইয়ের ছবি তুললেই এআই তা টেক্সটে রূপান্তর করবে।\n৪. নিয়মিত পড়লে প্রতিদিন XP ও নতুন ট্রফি আনলক হবে!',
        updatedAt: Date.now()
      }
    ];
    this.dailyLogs = [];
    this.stats = {
      studyMinutesToday: 0,
      streakDays: 1,
      lastStudyDate: todayStr,
      totalSessions: 0,
      weeklyHistory: {
        [todayStr]: 0
      }
    };
    this.syllabus = {
      'সাধারণ প্রস্তুতি': [
        { id: 'ch-init-1', title: 'অধ্যায় ১: পড়ার লক্ষ্য ও রুটিন নির্ধারণ', completed: false }
      ]
    };
    this.exams = [];
    this.quizzes = JSON.parse(JSON.stringify(DEFAULT_QUIZZES));
    this.formulas = JSON.parse(JSON.stringify(DEFAULT_FORMULAS));
    this.gamification = {
      xp: 50, // New user welcome bonus
      level: 1,
      levelTitle: 'শিক্ষানবিস (Novice Scholar)',
      badges: ['first_step']
    };
    this.health = {
      waterCount: 0,
      waterGoal: 8,
      lastWaterDate: todayStr,
      eyeBreaksCount: 0
    };

    this.saveAll();
    return this.getAllData();
  }

  // Reset to default sample data on logout
  resetToGuestData() {
    this.tasks = JSON.parse(JSON.stringify(DEFAULT_TASKS));
    this.flashcards = JSON.parse(JSON.stringify(DEFAULT_FLASHCARDS));
    this.notes = JSON.parse(JSON.stringify(DEFAULT_NOTES));
    this.dailyLogs = JSON.parse(JSON.stringify(DEFAULT_DAILY_LOGS));
    this.stats = this._getDefaultStats();
    this.syllabus = JSON.parse(JSON.stringify(DEFAULT_SYLLABUS));
    this.exams = JSON.parse(JSON.stringify(DEFAULT_EXAMS));
    this.quizzes = JSON.parse(JSON.stringify(DEFAULT_QUIZZES));
    this.formulas = JSON.parse(JSON.stringify(DEFAULT_FORMULAS));
    this.gamification = JSON.parse(JSON.stringify(DEFAULT_GAMIFICATION));
    this.health = JSON.parse(JSON.stringify(DEFAULT_HEALTH));
    this.saveAll();
  }

  // ==================== 1. SYLLABUS & OCR OPERATIONS ====================
  getSyllabus() {
    return this.syllabus;
  }

  addSubject(subjectName) {
    if (!this.syllabus[subjectName]) {
      this.syllabus[subjectName] = [];
      this.save(STORAGE_KEYS.SYLLABUS, this.syllabus);
    }
    return this.syllabus[subjectName];
  }

  addChapter(subject, title) {
    if (!this.syllabus[subject]) {
      this.syllabus[subject] = [];
    }
    const newCh = {
      id: 'ch_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      title: title.trim(),
      completed: false
    };
    this.syllabus[subject].push(newCh);
    this.save(STORAGE_KEYS.SYLLABUS, this.syllabus);
    return newCh;
  }

  addChaptersFromOCR(subject, titles) {
    if (!this.syllabus[subject]) {
      this.syllabus[subject] = [];
    }
    let count = 0;
    titles.forEach(t => {
      const trimmed = t.trim();
      if (trimmed.length > 2) {
        this.syllabus[subject].push({
          id: 'ch_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          title: trimmed,
          completed: false
        });
        count++;
      }
    });
    this.save(STORAGE_KEYS.SYLLABUS, this.syllabus);
    this.addXP(count * 10, 'সিলেবাস স্ক্যান করে অধ্যায় যোগ');
    return count;
  }

  toggleChapter(subject, chapterId) {
    if (this.syllabus[subject]) {
      const ch = this.syllabus[subject].find(c => c.id === chapterId);
      if (ch) {
        ch.completed = !ch.completed;
        this.save(STORAGE_KEYS.SYLLABUS, this.syllabus);
        if (ch.completed) {
          this.addXP(25, 'অধ্যায় সম্পন্ন!');
          this._checkSyllabusBadges();
        }
        return ch;
      }
    }
    return null;
  }

  deleteChapter(subject, chapterId) {
    if (this.syllabus[subject]) {
      this.syllabus[subject] = this.syllabus[subject].filter(c => c.id !== chapterId);
      this.save(STORAGE_KEYS.SYLLABUS, this.syllabus);
    }
  }

  _checkSyllabusBadges() {
    let completedCount = 0;
    Object.values(this.syllabus).forEach(chapters => {
      completedCount += chapters.filter(c => c.completed).length;
    });
    if (completedCount >= 5) {
      this.unlockBadge('syllabus_hero');
    }
  }

  // ==================== 2. EXAM COUNTDOWN OPERATIONS ====================
  getExams() {
    return this.exams.sort((a, b) => new Date(a.date) - new Date(b.date));
  }

  addExam(exam) {
    const newExam = {
      id: 'exam_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      title: exam.title,
      subject: exam.subject || 'সকল বিষয়',
      date: exam.date,
      targetScore: exam.targetScore || 'A+'
    };
    this.exams.push(newExam);
    this.save(STORAGE_KEYS.EXAMS, this.exams);
    return newExam;
  }

  deleteExam(examId) {
    this.exams = this.exams.filter(e => e.id !== examId);
    this.save(STORAGE_KEYS.EXAMS, this.exams);
  }

  // ==================== 3. QUIZ & MODEL TEST OPERATIONS ====================
  getQuizzes() {
    return this.quizzes;
  }

  addQuiz(q) {
    const newQuiz = {
      id: 'quiz_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      subject: q.subject || 'সাধারণ',
      question: q.question,
      options: q.options || [],
      correctIndex: parseInt(q.correctIndex, 10) || 0,
      explanation: q.explanation || ''
    };
    this.quizzes.push(newQuiz);
    this.save(STORAGE_KEYS.QUIZZES, this.quizzes);
    return newQuiz;
  }

  deleteQuiz(qId) {
    this.quizzes = this.quizzes.filter(q => q.id !== qId);
    this.save(STORAGE_KEYS.QUIZZES, this.quizzes);
  }

  // ==================== 4. FORMULA BANK OPERATIONS ====================
  getFormulas() {
    return this.formulas;
  }

  addFormula(f) {
    const newF = {
      id: 'f_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      subject: f.subject || 'গণিত',
      category: f.category || 'সাধারণ',
      title: f.title,
      formula: f.formula,
      note: f.note || ''
    };
    this.formulas.unshift(newF);
    this.save(STORAGE_KEYS.FORMULAS, this.formulas);
    return newF;
  }

  deleteFormula(fId) {
    this.formulas = this.formulas.filter(f => f.id !== fId);
    this.save(STORAGE_KEYS.FORMULAS, this.formulas);
  }

  // ==================== 5. GAMIFICATION & XP OPERATIONS ====================
  getGamification() {
    return this.gamification;
  }

  getBadgeDefinitions() {
    return BADGE_DEFINITIONS;
  }

  addXP(amount, reason = '') {
    this.gamification.xp = (this.gamification.xp || 0) + amount;
    // Level calculation: Every 200 XP = 1 Level
    const newLevel = Math.floor(this.gamification.xp / 200) + 1;
    const levelTitles = [
      'শিক্ষানবিস (Novice Scholar)',
      'মনোযোগী পাঠক (Focused Learner)',
      'নিয়মিত সাধক (Dedicated Seeker)',
      'স্টাডি ওয়ারিয়র (Study Warrior)',
      'জ্ঞান সাধক (Wisdom Master)',
      'গ্র্যান্ডমাস্টার (Grandmaster)'
    ];
    this.gamification.level = newLevel;
    this.gamification.levelTitle = levelTitles[Math.min(newLevel - 1, levelTitles.length - 1)];

    // Check automatic badge unlock based on XP
    BADGE_DEFINITIONS.forEach(b => {
      if (this.gamification.xp >= b.reqXP && !this.gamification.badges.includes(b.id)) {
        this.unlockBadge(b.id);
      }
    });

    this.save(STORAGE_KEYS.GAMIFICATION, this.gamification);
    return { xp: this.gamification.xp, level: this.gamification.level, reason };
  }

  unlockBadge(badgeId) {
    if (!this.gamification.badges.includes(badgeId)) {
      this.gamification.badges.push(badgeId);
      this.save(STORAGE_KEYS.GAMIFICATION, this.gamification);
      if (window.soundFX && typeof window.soundFX.playBadgeSound === 'function') {
        window.soundFX.playBadgeSound();
      }
      if (typeof window.showToast === 'function') {
        const b = BADGE_DEFINITIONS.find(x => x.id === badgeId);
        window.showToast(`🏆 নতুন ব্যাজ আনলক: ${b ? b.name : badgeId}!`, 'success');
      }
      return true;
    }
    return false;
  }

  // ==================== 6. HEALTH & WATER OPERATIONS ====================
  getHealth() {
    this._verifyDailyHealth();
    return this.health;
  }

  drinkWater() {
    this._verifyDailyHealth();
    this.health.waterCount = (this.health.waterCount || 0) + 1;
    this.save(STORAGE_KEYS.HEALTH, this.health);
    this.addXP(10, 'পানি পান করা');
    if (this.health.waterCount >= (this.health.waterGoal || 8)) {
      this.unlockBadge('water_champ');
    }
    return this.health.waterCount;
  }

  logEyeBreak() {
    this.health.eyeBreaksCount = (this.health.eyeBreaksCount || 0) + 1;
    this.save(STORAGE_KEYS.HEALTH, this.health);
    this.addXP(15, '২০-২০-২০ চোখের বিশ্রাম সম্পন্ন');
    return this.health.eyeBreaksCount;
  }

  // ==================== 7. AI STUDY ASSISTANT SETTINGS ====================
  getAISettings() {
    return this.aiSettings;
  }

  saveAISettings(settings) {
    this.aiSettings = { ...this.aiSettings, ...settings };
    this.save(STORAGE_KEYS.AI_SETTINGS, this.aiSettings);
    return this.aiSettings;
  }
}

// Global storage instance
window.studyStorage = new StudyStorage();

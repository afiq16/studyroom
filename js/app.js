/**
 * StudyRoom Pro - Core Application Controller
 * Ultra-fast Vanilla JavaScript ES6+
 */

// Bengali Motivational Quotes for Study
const MOTIVATIONAL_QUOTES = [
  "প্রতিদিনের ছোট ছোট প্রচেষ্টাই একদিন বিশাল সফলতায় রূপ নেয়।",
  "সাফল্য কোনো অলৌকিক ঘটনা নয়, এটি ধারাবাহিক অভ্যাসের ফল।",
  "আজকের করা কঠিন পরিশ্রম আগামীকালের সহজ জীবনের ভিত গড়ে দেয়।",
  "মনযোগ হলো এক মহাশক্তি; যেখানে মনযোগ দেবেন, সেখানেই সাফল্য ফুটবে।",
  "দেরি হলেও শুরু করুন, থেমে থাকার চেয়ে কচ্ছপের গতিতে এগিয়ে যাওয়াও উত্তম।",
  "জ্ঞান হলো এমন এক সম্পদ, যা কেউ কখনো আপনার কাছ থেকে কেড়ে নিতে পারবে না।"
];

// Application State
const AppState = {
  currentTab: 'dashboard',
  timer: {
    mode: 'focus', // 'focus', 'short', 'long', 'stopwatch'
    durationSec: 25 * 60,
    remainingSec: 25 * 60,
    elapsedSec: 0,
    isRunning: false,
    intervalId: null,
    sessionCount: 1,
    activeSubject: ''
  },
  flashcards: {
    currentIndex: 0,
    activeDeck: 'all',
    filteredList: []
  },
  taskFilter: 'all',
  noteSearchQuery: '',
  syllabus: {
    selectedSubject: 'পদার্থবিজ্ঞান',
    selectedImageFile: null,
    isScanning: false
  },
  quiz: {
    activeQuestions: [],
    currentIndex: 0,
    score: 0,
    timerId: null,
    timerSec: 45,
    isAnswered: false
  },
  formulaFilter: 'all',
  lastAlarmHourMin: null
};

/* ===================================================================
   1. INITIALIZATION & NAVIGATION
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initClockAndQuotes();
  initNavigation();
  initTimer();
  initTasks();
  initFlashcards();
  initNotes();
  initDailyLog();
  initAmbientControls();
  initKeyboardShortcuts();
  initAnalytics();
  initSyllabusAndOCR();
  initQuizEngine();
  initFormulaBank();
  initGamification();
  initHealthAndEyeRest();
  initAIStudyBuddy();

  // Global refresh handler for external modules (e.g. Firebase)
  window.refreshAllViews = () => {
    renderDashboard();
    updateNightlyCountdown();
    renderTasks();
    renderFlashcards();
    renderNotes();
    renderDailyLog();
    renderAnalytics();
    renderSyllabus();
    renderQuizView();
    renderFormulas();
    renderGamification();
    updateGamificationHeader();
    updateHealthUI();
  };

  window.refreshAllViews();
});

// Switch Tab View
function switchTab(tabId) {
  AppState.currentTab = tabId;

  // View titles map
  const viewTitles = {
    'dashboard': 'হোম ও ড্যাশবোর্ড',
    'timer': 'পোমোডোরো ফোকাস টাইমার',
    'tasks': 'পড়ার রুটিন ও টাস্ক',
    'dailylog': 'দৈনিক হিসাব খাতা (11PM - 12AM)',
    'analytics': 'পরিসংখ্যান ও প্রগ্রেস',
    'syllabus': 'সিলেবাস ও স্ক্যানার (OCR)',
    'quiz': 'মডেল টেস্ট ও MCQ কুইজ',
    'formulas': 'সূত্র ভাণ্ডার (Formulas)',
    'flashcards': 'স্মৃতি ঝালাই ফ্ল্যাশ কার্ড',
    'notes': 'স্মার্ট নোটস ও সামারি',
    'gamification': 'লেভেল, XP ও ব্যাজ'
  };

  const titleEl = document.getElementById('header-active-view-title');
  if (titleEl && viewTitles[tabId]) {
    titleEl.textContent = viewTitles[tabId];
  }

  // Update nav buttons across desktop sidebar and mobile drawer
  document.querySelectorAll('.nav-link, .nav-tab').forEach(btn => {
    if (btn.dataset.tab === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Update mobile bottom nav items
  document.querySelectorAll('.mobile-nav-item').forEach(btn => {
    if (btn.dataset.tab === tabId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Show corresponding view
  document.querySelectorAll('.tab-view').forEach(view => {
    view.classList.add('hidden');
  });

  const activeView = document.getElementById(`view-${tabId}`);
  if (activeView) {
    activeView.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Auto-close mobile drawer if open
  if (typeof window.closeMobileDrawer === 'function') {
    window.closeMobileDrawer();
  }

  // Trigger tab-specific renders
  if (tabId === 'dashboard') renderDashboard();
  if (tabId === 'tasks') renderTasks();
  if (tabId === 'flashcards') renderFlashcards();
  if (tabId === 'notes') renderNotes();
  if (tabId === 'dailylog') renderDailyLog();
  if (tabId === 'analytics') renderAnalytics();
  if (tabId === 'syllabus') renderSyllabus();
  if (tabId === 'quiz') renderQuizView();
  if (tabId === 'formulas') renderFormulas();
  if (tabId === 'gamification') renderGamification();
}
window.switchTab = switchTab;

window.openMobileDrawer = function() {
  const drawer = document.getElementById('mobile-drawer');
  if (drawer) drawer.classList.remove('hidden');
};

window.closeMobileDrawer = function() {
  const drawer = document.getElementById('mobile-drawer');
  if (drawer) drawer.classList.add('hidden');
};

function initNavigation() {
  document.querySelectorAll('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
}

/* ===================================================================
   2. LIVE CLOCK, DATES & MOTIVATION
   =================================================================== */

function initClockAndQuotes() {
  const timeEl = document.getElementById('live-time');
  const dateEl = document.getElementById('live-date');
  const quoteEl = document.getElementById('daily-quote');
  const zenQuoteEl = document.getElementById('zen-quote');

  const randomQuote = MOTIVATIONAL_QUOTES[Math.floor(Math.random() * MOTIVATIONAL_QUOTES.length)];
  if (quoteEl) quoteEl.textContent = `"${randomQuote}"`;
  if (zenQuoteEl) zenQuoteEl.textContent = `"${randomQuote}"`;

  const bengaliMonths = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
  ];

  function updateClock() {
    const now = new Date();
    if (timeEl) {
      timeEl.textContent = now.toLocaleTimeString('en-US', { hour12: true });
    }
    if (dateEl) {
      dateEl.textContent = `${now.getDate()} ${bengaliMonths[now.getMonth()]}, ${now.getFullYear()}`;
    }
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/* ===================================================================
   3. POMODORO TIMER ENGINE & ZEN MODE
   =================================================================== */

function initTimer() {
  const modeFocus = document.getElementById('mode-focus');
  const modeShort = document.getElementById('mode-short');
  const modeLong = document.getElementById('mode-long');
  const modeStopwatch = document.getElementById('mode-stopwatch');

  const toggleBtn = document.getElementById('timer-toggle-btn');
  const resetBtn = document.getElementById('timer-reset-btn');
  const fullscreenBtn = document.getElementById('timer-fullscreen-btn');
  const zenBtn = document.getElementById('zen-mode-btn');

  const zenOverlay = document.getElementById('zen-overlay');
  const closeZenBtn = document.getElementById('close-zen-btn');
  const zenToggleBtn = document.getElementById('zen-toggle-btn');
  const zenResetBtn = document.getElementById('zen-reset-btn');

  const subjectInput = document.getElementById('timer-subject-input');

  // Mode Selection
  if (modeFocus) modeFocus.addEventListener('click', () => setTimerMode('focus'));
  if (modeShort) modeShort.addEventListener('click', () => setTimerMode('short'));
  if (modeLong) modeLong.addEventListener('click', () => setTimerMode('long'));
  if (modeStopwatch) modeStopwatch.addEventListener('click', () => setTimerMode('stopwatch'));

  // Controls
  if (toggleBtn) toggleBtn.addEventListener('click', toggleTimer);
  if (resetBtn) resetBtn.addEventListener('click', resetTimer);
  if (fullscreenBtn) fullscreenBtn.addEventListener('click', openZenMode);
  if (zenBtn) zenBtn.addEventListener('click', openZenMode);

  // Zen Mode controls
  if (closeZenBtn) closeZenBtn.addEventListener('click', closeZenMode);
  if (zenToggleBtn) zenToggleBtn.addEventListener('click', toggleTimer);
  if (zenResetBtn) zenResetBtn.addEventListener('click', resetTimer);

  if (subjectInput) {
    subjectInput.addEventListener('input', (e) => {
      AppState.timer.activeSubject = e.target.value.trim();
      const zenTaskTitle = document.getElementById('zen-task-title');
      if (zenTaskTitle) {
        zenTaskTitle.textContent = AppState.timer.activeSubject || 'গভীর মনযোগের সময় (Focus Session)';
      }
    });
  }

  // Custom durations configuration
  ['cfg-focus-min', 'cfg-short-min', 'cfg-long-min'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('change', () => {
        applyCustomDurations();
      });
    }
  });

  updateTimerDisplay();
}

function setTimerMode(mode) {
  if (AppState.timer.isRunning) {
    pauseTimer();
  }

  AppState.timer.mode = mode;
  const cfgFocus = parseInt(document.getElementById('cfg-focus-min')?.value || 25, 10);
  const cfgShort = parseInt(document.getElementById('cfg-short-min')?.value || 5, 10);
  const cfgLong = parseInt(document.getElementById('cfg-long-min')?.value || 15, 10);

  if (mode === 'focus') {
    AppState.timer.durationSec = cfgFocus * 60;
  } else if (mode === 'short') {
    AppState.timer.durationSec = cfgShort * 60;
  } else if (mode === 'long') {
    AppState.timer.durationSec = cfgLong * 60;
  } else if (mode === 'stopwatch') {
    AppState.timer.durationSec = 0;
    AppState.timer.elapsedSec = 0;
  }

  AppState.timer.remainingSec = AppState.timer.durationSec;

  // Highlight Mode Buttons
  const modes = ['focus', 'short', 'long', 'stopwatch'];
  modes.forEach(m => {
    const btn = document.getElementById(`mode-${m}`);
    if (!btn) return;
    if (m === mode) {
      btn.className = 'timer-mode-btn px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-brand-600 text-white transition shadow-md';
    } else {
      btn.className = 'timer-mode-btn px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-400 hover:text-white transition';
    }
  });

  const badge = document.getElementById('timer-mode-badge');
  if (badge) {
    const labels = {
      focus: 'Focus Session',
      short: 'Short Break',
      long: 'Long Break',
      stopwatch: 'Stopwatch Mode'
    };
    badge.textContent = labels[mode] || 'Focus Time';
  }

  updateTimerDisplay();
}

function toggleTimer() {
  if (AppState.timer.isRunning) {
    pauseTimer();
  } else {
    startTimer();
  }
}

function startTimer() {
  if (AppState.timer.isRunning) return;

  AppState.timer.isRunning = true;
  updateTimerButtons(true);

  const displayRing = document.getElementById('timer-progress-ring');
  if (displayRing) displayRing.parentElement.classList.add('timer-running');

  const stateLabel = document.getElementById('timer-state-label');
  if (stateLabel) stateLabel.textContent = 'চলছে...';

  AppState.timer.intervalId = setInterval(() => {
    if (AppState.timer.mode === 'stopwatch') {
      AppState.timer.elapsedSec++;
      AppState.timer.remainingSec = AppState.timer.elapsedSec;
    } else {
      if (AppState.timer.remainingSec > 0) {
        AppState.timer.remainingSec--;
      } else {
        handleTimerComplete();
        return;
      }
    }
    updateTimerDisplay();
  }, 1000);
}

function pauseTimer() {
  AppState.timer.isRunning = false;
  if (AppState.timer.intervalId) {
    clearInterval(AppState.timer.intervalId);
    AppState.timer.intervalId = null;
  }
  updateTimerButtons(false);

  const displayRing = document.getElementById('timer-progress-ring');
  if (displayRing) displayRing.parentElement.classList.remove('timer-running');

  const stateLabel = document.getElementById('timer-state-label');
  if (stateLabel) stateLabel.textContent = 'বিরতি';
}

function resetTimer() {
  pauseTimer();
  if (AppState.timer.mode === 'stopwatch') {
    AppState.timer.elapsedSec = 0;
    AppState.timer.remainingSec = 0;
  } else {
    AppState.timer.remainingSec = AppState.timer.durationSec;
  }
  const stateLabel = document.getElementById('timer-state-label');
  if (stateLabel) stateLabel.textContent = 'প্রস্তুত';
  updateTimerDisplay();
}

function handleTimerComplete() {
  pauseTimer();

  // Play chime with synthetic Web Audio API
  if (window.studyAudio) {
    window.studyAudio.playChime();
  }

  if (AppState.timer.mode === 'focus') {
    const mins = Math.round(AppState.timer.durationSec / 60);
    window.studyStorage.logCompletedSession(mins);
    AppState.timer.sessionCount++;

    const sessionInd = document.getElementById('session-count-indicator');
    if (sessionInd) sessionInd.textContent = `সেশন: #${AppState.timer.sessionCount}`;

    showToast(`🎉 চমৎকার! আপনার ${mins} মিনিটের ফোকাস সেশন সফলভাবে সম্পন্ন হয়েছে!`, 'success');

    // Auto prompt break
    if (AppState.timer.sessionCount % 4 === 0) {
      setTimerMode('long');
    } else {
      setTimerMode('short');
    }
  } else {
    showToast('বিরতি শেষ! প্রস্তুত হয়ে পুনরায় ফোকাস সেশন শুরু করুন।', 'info');
    setTimerMode('focus');
  }

  renderDashboard();
  updateNightlyCountdown();
  renderAnalytics();
}

function updateTimerDisplay() {
  const sec = AppState.timer.remainingSec;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  const timeFormatted = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;

  const mainDisplay = document.getElementById('main-timer-display');
  const zenDisplay = document.getElementById('zen-timer-display');

  if (mainDisplay) mainDisplay.textContent = timeFormatted;
  if (zenDisplay) zenDisplay.textContent = timeFormatted;

  // Title bar update for quick tab preview
  document.title = AppState.timer.isRunning 
    ? `(${timeFormatted}) StudyRoom Pro` 
    : 'StudyRoom Pro | স্মার্ট অধ্যয়ন সহযোগী';

  // SVG Progress Ring
  const ring = document.getElementById('timer-progress-ring');
  if (ring && AppState.timer.durationSec > 0 && AppState.timer.mode !== 'stopwatch') {
    const circumference = 2 * Math.PI * 100; // r=100
    const progress = AppState.timer.remainingSec / AppState.timer.durationSec;
    const offset = circumference * (1 - progress);
    ring.style.strokeDashoffset = offset;
  }
}

function updateTimerButtons(running) {
  const btnLabel = document.getElementById('timer-btn-label');
  const playIcon = document.getElementById('timer-play-icon');
  const zenBtnText = document.getElementById('zen-btn-text');

  if (running) {
    if (btnLabel) btnLabel.textContent = 'থামান (Pause)';
    if (zenBtnText) zenBtnText.textContent = 'থামান (Pause)';
    if (playIcon) playIcon.innerHTML = '<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>';
  } else {
    if (btnLabel) btnLabel.textContent = 'শুরু করুন (Start)';
    if (zenBtnText) zenBtnText.textContent = 'শুরু করুন (Start)';
    if (playIcon) playIcon.innerHTML = '<path d="M8 5v14l11-7z"/>';
  }
}

function applyCustomDurations() {
  if (!AppState.timer.isRunning) {
    setTimerMode(AppState.timer.mode);
  }
}

// Zen Mode Overlay
function openZenMode() {
  const overlay = document.getElementById('zen-overlay');
  if (overlay) {
    overlay.classList.remove('hidden');
    setTimeout(() => overlay.classList.remove('opacity-0'), 10);
  }
}

function closeZenMode() {
  const overlay = document.getElementById('zen-overlay');
  if (overlay) {
    overlay.classList.add('opacity-0');
    setTimeout(() => overlay.classList.add('hidden'), 300);
  }
}

// Quickstart subject from Dashboard
window.quickStartSubject = function(subjectName) {
  const subInput = document.getElementById('timer-subject-input');
  if (subInput) subInput.value = subjectName;
  AppState.timer.activeSubject = subjectName;

  const zenTitle = document.getElementById('zen-task-title');
  if (zenTitle) zenTitle.textContent = subjectName;

  switchTab('timer');
  setTimerMode('focus');
  startTimer();
  showToast(`🚀 "${subjectName}" বিষয়ের জন্য টাইমার শুরু হয়েছে!`, 'info');
};

/* ===================================================================
   4. TASK MANAGEMENT MODULE
   =================================================================== */

function initTasks() {
  const filter = document.getElementById('task-filter-subject');
  if (filter) {
    filter.addEventListener('change', (e) => {
      AppState.taskFilter = e.target.value;
      renderTasks();
    });
  }
}

function renderTasks() {
  const tasks = window.studyStorage.getTasks();
  const filter = AppState.taskFilter;

  const filtered = filter === 'all' 
    ? tasks 
    : tasks.filter(t => (t.subject || '').includes(filter));

  const todoList = document.getElementById('tasks-todo-list');
  const inprogressList = document.getElementById('tasks-inprogress-list');
  const doneList = document.getElementById('tasks-done-list');

  const countTodo = document.getElementById('count-todo');
  const countInprogress = document.getElementById('count-inprogress');
  const countDone = document.getElementById('count-done');

  if (!todoList || !inprogressList || !doneList) return;

  const todoTasks = filtered.filter(t => t.status === 'todo');
  const inprogTasks = filtered.filter(t => t.status === 'inprogress');
  const doneTasks = filtered.filter(t => t.status === 'done');

  if (countTodo) countTodo.textContent = todoTasks.length;
  if (countInprogress) countInprogress.textContent = inprogTasks.length;
  if (countDone) countDone.textContent = doneTasks.length;

  todoList.innerHTML = todoTasks.length ? todoTasks.map(t => createTaskCardHTML(t)).join('') : '<p class="text-xs text-slate-500 text-center py-6">কোনো টাস্ক বাকি নেই!</p>';
  inprogressList.innerHTML = inprogTasks.length ? inprogTasks.map(t => createTaskCardHTML(t)).join('') : '<p class="text-xs text-slate-500 text-center py-6">এখন কোনো টাস্ক চলছে না।</p>';
  doneList.innerHTML = doneTasks.length ? doneTasks.map(t => createTaskCardHTML(t)).join('') : '<p class="text-xs text-slate-500 text-center py-6">এখনো কোনো টাস্ক সম্পন্ন হয়নি।</p>';
}

function createTaskCardHTML(task) {
  const priorityClass = `priority-${task.priority || 'medium'}`;
  const priorityBadge = task.priority === 'high' 
    ? '<span class="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded">জরুরি</span>' 
    : '';

  return `
    <div class="p-3.5 rounded-xl bg-dark-card border border-white/[0.06] ${priorityClass} hover:border-brand-500/30 transition flex flex-col justify-between group">
      <div>
        <div class="flex items-center justify-between gap-2 mb-1.5">
          <span class="text-[11px] font-semibold text-brand-400">${task.subject || 'সাধারণ'}</span>
          ${priorityBadge}
        </div>
        <p class="text-xs font-semibold text-slate-200 leading-snug">${escapeHTML(task.title)}</p>
      </div>

      <div class="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between">
        <span class="text-[10px] text-slate-500 font-mono">⏱️ ${task.est || 25} মি.</span>
        
        <div class="flex items-center gap-1.5">
          ${task.status !== 'inprogress' && task.status !== 'done' ? `
            <button onclick="changeTaskStatus('${task.id}', 'inprogress')" class="p-1.5 rounded hover:bg-dark-hover text-brand-400 text-xs" title="পড়তে শুরু করুন">
              ▶
            </button>
          ` : ''}

          ${task.status !== 'done' ? `
            <button onclick="changeTaskStatus('${task.id}', 'done')" class="p-1.5 rounded hover:bg-dark-hover text-emerald-400 text-xs" title="সম্পন্ন চিহ্নিত করুন">
              ✓
            </button>
          ` : `
            <button onclick="changeTaskStatus('${task.id}', 'todo')" class="p-1.5 rounded hover:bg-dark-hover text-amber-400 text-xs" title="পুনরায় সক্রিয় করুন">
              ↺
            </button>
          `}

          <button onclick="deleteTaskItem('${task.id}')" class="p-1.5 rounded hover:bg-dark-hover text-rose-400 text-xs opacity-60 group-hover:opacity-100 transition" title="মুছুন">
            ✕
          </button>
        </div>
      </div>
    </div>
  `;
}

window.handleCreateTask = function(e) {
  e.preventDefault();
  const title = document.getElementById('task-input-title').value.trim();
  const subject = document.getElementById('task-input-subject').value;
  const priority = document.getElementById('task-input-priority').value;
  const est = document.getElementById('task-input-est').value;

  if (!title) return;

  window.studyStorage.addTask({ title, subject, priority, est });
  document.getElementById('new-task-form').reset();
  closeModal('task-modal');
  renderTasks();
  renderDashboard();
  updateNightlyCountdown();
  showToast('নতুন টাস্ক সফলভাবে যুক্ত হয়েছে!', 'success');
};

window.changeTaskStatus = function(taskId, newStatus) {
  window.studyStorage.updateTaskStatus(taskId, newStatus);
  renderTasks();
  renderDashboard();
  updateNightlyCountdown();
  if (newStatus === 'done') {
    showToast('অভিনন্দন! একটি টাস্ক সম্পন্ন হয়েছে।', 'success');
  }
};

window.deleteTaskItem = function(taskId) {
  window.studyStorage.deleteTask(taskId);
  renderTasks();
  renderDashboard();
  updateNightlyCountdown();
  showToast('টাস্ক মুছে ফেলা হয়েছে।', 'info');
};

/* ===================================================================
   5. ACTIVE RECALL FLASHCARDS MODULE
   =================================================================== */

function initFlashcards() {
  const cardElement = document.getElementById('flashcard-element');
  const prevBtn = document.getElementById('fc-btn-prev');
  const nextBtn = document.getElementById('fc-btn-next');
  const deleteBtn = document.getElementById('fc-btn-delete');
  const deckSelect = document.getElementById('flashcard-deck-select');

  // Flip card on click
  if (cardElement) {
    cardElement.addEventListener('click', () => {
      cardElement.classList.toggle('is-flipped');
    });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => prevFlashcard());
  if (nextBtn) nextBtn.addEventListener('click', () => nextFlashcard());
  if (deleteBtn) deleteBtn.addEventListener('click', () => deleteCurrentFlashcard());

  // Rating buttons
  ['hard', 'good', 'easy'].forEach(rating => {
    const btn = document.getElementById(`fc-btn-${rating}`);
    if (btn) {
      btn.addEventListener('click', () => rateCurrentCard(rating));
    }
  });

  if (deckSelect) {
    deckSelect.addEventListener('change', (e) => {
      AppState.flashcards.activeDeck = e.target.value;
      AppState.flashcards.currentIndex = 0;
      renderFlashcards();
    });
  }
}

function renderFlashcards() {
  const allCards = window.studyStorage.getFlashcards();
  const deckFilter = AppState.flashcards.activeDeck;

  // Populate decks dropdown
  const deckSelect = document.getElementById('flashcard-deck-select');
  if (deckSelect) {
    const decks = [...new Set(allCards.map(c => c.deck || 'সাধারণ ডেক'))];
    deckSelect.innerHTML = `<option value="all">সব ডেক (All Decks)</option>` + 
      decks.map(d => `<option value="${escapeHTML(d)}" ${d === deckFilter ? 'selected' : ''}>${escapeHTML(d)}</option>`).join('');
  }

  const filtered = deckFilter === 'all' 
    ? allCards 
    : allCards.filter(c => (c.deck || 'সাধারণ ডেক') === deckFilter);

  AppState.flashcards.filteredList = filtered;

  const cardElement = document.getElementById('flashcard-element');
  const questionEl = document.getElementById('fc-question-text');
  const answerEl = document.getElementById('fc-answer-text');
  const subjectTagEl = document.getElementById('fc-subject-tag');
  const counterEl = document.getElementById('fc-counter');
  const deckTitleEl = document.getElementById('fc-deck-title');

  if (cardElement) {
    cardElement.classList.remove('is-flipped');
  }

  if (!filtered.length) {
    if (questionEl) questionEl.textContent = 'কোনো ফ্ল্যাশ কার্ড তৈরি করা নেই!';
    if (answerEl) answerEl.textContent = 'উপরের "নতুন ফ্ল্যাশ কার্ড" বাটনে ক্লিক করে কার্ড তৈরি করুন।';
    if (subjectTagEl) subjectTagEl.textContent = '-';
    if (counterEl) counterEl.textContent = '০ / ০';
    if (deckTitleEl) deckTitleEl.textContent = 'খালি ডেক';
    return;
  }

  let idx = AppState.flashcards.currentIndex;
  if (idx >= filtered.length) idx = 0;
  if (idx < 0) idx = filtered.length - 1;
  AppState.flashcards.currentIndex = idx;

  const current = filtered[idx];
  if (questionEl) questionEl.textContent = current.question;
  if (answerEl) answerEl.textContent = current.answer;
  if (subjectTagEl) subjectTagEl.textContent = current.deck || 'সাধারণ ডেক';
  if (counterEl) counterEl.textContent = `কার্ড ${idx + 1} / ${filtered.length}`;
  if (deckTitleEl) deckTitleEl.textContent = current.deck || 'সাধারণ ডেক';
}

function nextFlashcard() {
  if (AppState.flashcards.filteredList.length <= 1) return;
  AppState.flashcards.currentIndex = (AppState.flashcards.currentIndex + 1) % AppState.flashcards.filteredList.length;
  renderFlashcards();
}

function prevFlashcard() {
  if (AppState.flashcards.filteredList.length <= 1) return;
  AppState.flashcards.currentIndex = (AppState.flashcards.currentIndex - 1 + AppState.flashcards.filteredList.length) % AppState.flashcards.filteredList.length;
  renderFlashcards();
}

function rateCurrentCard(rating) {
  const current = AppState.flashcards.filteredList[AppState.flashcards.currentIndex];
  if (!current) return;

  window.studyStorage.updateFlashcardScore(current.id, rating);
  showToast(`কার্ড রেটিং: ${rating.toUpperCase()} সংরক্ষিত!`, 'info');
  nextFlashcard();
}

function deleteCurrentFlashcard() {
  const current = AppState.flashcards.filteredList[AppState.flashcards.currentIndex];
  if (!current) return;

  window.studyStorage.deleteFlashcard(current.id);
  AppState.flashcards.currentIndex = Math.max(0, AppState.flashcards.currentIndex - 1);
  renderFlashcards();
  renderDashboard();
  updateNightlyCountdown();
  showToast('ফ্ল্যাশ কার্ডটি মুছে ফেলা হয়েছে।', 'info');
}

window.handleCreateFlashcard = function(e) {
  e.preventDefault();
  const deck = document.getElementById('fc-input-deck').value.trim();
  const question = document.getElementById('fc-input-question').value.trim();
  const answer = document.getElementById('fc-input-answer').value.trim();

  if (!question || !answer) return;

  window.studyStorage.addFlashcard({ deck, question, answer });
  document.getElementById('new-fc-form').reset();
  closeModal('flashcard-modal');
  renderFlashcards();
  renderDashboard();
  updateNightlyCountdown();
  showToast('নতুন ফ্ল্যাশ কার্ড যুক্ত হয়েছে!', 'success');
};

/* ===================================================================
   6. SMART NOTES MODULE
   =================================================================== */

function initNotes() {
  const searchInput = document.getElementById('note-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      AppState.noteSearchQuery = e.target.value.toLowerCase().trim();
      renderNotes();
    });
  }
}

function renderNotes() {
  const notes = window.studyStorage.getNotes();
  const query = AppState.noteSearchQuery;
  const grid = document.getElementById('notes-grid');
  if (!grid) return;

  const filtered = query 
    ? notes.filter(n => (n.title || '').toLowerCase().includes(query) || (n.content || '').toLowerCase().includes(query) || (n.tag || '').toLowerCase().includes(query))
    : notes;

  if (!filtered.length) {
    grid.innerHTML = '<div class="col-span-full text-center py-12 text-slate-500 text-xs">কোনো নোট পাওয়া যায়নি! নতুন নোট তৈরি করুন।</div>';
    return;
  }

  grid.innerHTML = filtered.map(n => `
    <div class="p-5 rounded-2xl bg-dark-card border border-white/[0.06] note-card-${n.color || 'indigo'} flex flex-col justify-between hover:border-white/[0.15] transition group">
      <div>
        <div class="flex items-center justify-between gap-2 mb-2">
          <span class="px-2 py-0.5 rounded-full bg-dark-surface text-brand-400 text-[10px] font-bold">${escapeHTML(n.tag || 'নোট')}</span>
          <button onclick="deleteNoteItem('${n.id}')" class="text-xs text-rose-400/60 hover:text-rose-400 opacity-0 group-hover:opacity-100 transition" title="মুছুন">✕</button>
        </div>
        <h3 class="text-sm font-bold text-white mb-2 leading-snug">${escapeHTML(n.title)}</h3>
        <p class="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap line-clamp-6">${escapeHTML(n.content)}</p>
      </div>

      <div class="mt-4 pt-3 border-t border-white/[0.06] text-[10px] text-slate-500 flex items-center justify-between">
        <span>${new Date(n.updatedAt || Date.now()).toLocaleDateString('bn-BD')}</span>
        <button onclick="copyNoteContent('${n.id}')" class="text-slate-400 hover:text-slate-200">কপি করুন 📋</button>
      </div>
    </div>
  `).join('');
}

window.handleCreateNote = function(e) {
  e.preventDefault();
  const title = document.getElementById('note-input-title').value.trim();
  const tag = document.getElementById('note-input-tag').value.trim();
  const color = document.getElementById('note-input-color').value;
  const content = document.getElementById('note-input-content').value.trim();

  if (!title || !content) return;

  window.studyStorage.addNote({ title, tag, color, content });
  document.getElementById('new-note-form').reset();
  closeModal('note-modal');
  renderNotes();
  showToast('নোট সফলভাবে সংরক্ষিত হয়েছে!', 'success');
};

window.deleteNoteItem = function(noteId) {
  window.studyStorage.deleteNote(noteId);
  renderNotes();
  showToast('নোট মুছে ফেলা হয়েছে।', 'info');
};

window.copyNoteContent = function(noteId) {
  const note = window.studyStorage.getNotes().find(x => x.id === noteId);
  if (note) {
    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
    showToast('নোটের লেখা ক্লিপবোর্ডে কপি হয়েছে!', 'success');
  }
};

/* ===================================================================
   7. DASHBOARD & ANALYTICS
   =================================================================== */

function renderDashboard() {
  const tasks = window.studyStorage.getTasks();
  const flashcards = window.studyStorage.getFlashcards();
  const stats = window.studyStorage.stats;

  // Streak Counter
  const streakEl = document.getElementById('streak-counter');
  if (streakEl) streakEl.textContent = `${stats.streakDays || 1} দিন`;

  // Study Time Today
  const timeTodayEl = document.getElementById('dash-study-time');
  const progressEl = document.getElementById('dash-study-progress');
  const minsToday = stats.studyMinutesToday || 0;
  if (timeTodayEl) timeTodayEl.textContent = `${minsToday} মি.`;
  if (progressEl) {
    const pct = Math.min(100, Math.round((minsToday / 120) * 100)); // 120 mins target
    progressEl.style.width = `${pct}%`;
  }

  // Tasks Metrics
  const tasksDone = tasks.filter(t => t.status === 'done').length;
  const tasksDoneEl = document.getElementById('dash-tasks-done');
  const tasksTotalEl = document.getElementById('dash-tasks-total');
  if (tasksDoneEl) tasksDoneEl.textContent = tasksDone;
  if (tasksTotalEl) tasksTotalEl.textContent = `/ ${tasks.length} টাস্ক`;

  // Flashcards Count
  const fcCountEl = document.getElementById('dash-flashcards-count');
  if (fcCountEl) fcCountEl.textContent = flashcards.length;

  // Dashboard Task List Preview (top 4 pending)
  const previewList = document.getElementById('dash-task-list');
  if (previewList) {
    const pending = tasks.filter(t => t.status !== 'done').slice(0, 4);
    if (pending.length) {
      previewList.innerHTML = pending.map(t => `
        <div class="flex items-center justify-between p-2.5 rounded-xl bg-dark-surface/60 border border-white/[0.06] hover:border-brand-500/30 transition text-xs">
          <div class="flex items-center gap-2 overflow-hidden pr-2">
            <button onclick="changeTaskStatus('${t.id}', 'done')" class="w-4 h-4 rounded border border-slate-500 hover:border-emerald-400 flex items-center justify-center text-[10px] text-transparent hover:text-emerald-400">✓</button>
            <span class="truncate text-slate-200 font-medium">${escapeHTML(t.title)}</span>
          </div>
          <span class="text-[10px] text-brand-400 font-semibold whitespace-nowrap">${t.subject}</span>
        </div>
      `).join('');
    } else {
      previewList.innerHTML = '<p class="text-xs text-slate-500 text-center py-6">কোনো বাকি থাকা টাস্ক নেই! অভিনন্দন 🎉</p>';
    }
  }
}

function initAnalytics() {
  window.addEventListener('resize', () => {
    if (AppState.currentTab === 'analytics') {
      renderAnalytics();
    }
  });
}

function renderAnalytics() {
  const stats = window.studyStorage.stats;
  const weekly = window.studyStorage.getWeeklyData();

  const totalMin = weekly.minutes.reduce((a, b) => a + b, 0);
  const weeklyTotalEl = document.getElementById('stat-weekly-total');
  if (weeklyTotalEl) weeklyTotalEl.textContent = totalMin;

  const streakEl = document.getElementById('stat-streak');
  if (streakEl) streakEl.textContent = `${stats.streakDays || 1} দিন`;

  const sessionsEl = document.getElementById('stat-sessions');
  if (sessionsEl) sessionsEl.textContent = `${stats.totalSessions || 0} টি`;

  const tasksDone = window.studyStorage.getTasks().filter(t => t.status === 'done').length;
  const tasksDoneEl = document.getElementById('stat-tasks-total');
  if (tasksDoneEl) tasksDoneEl.textContent = `${tasksDone} টি`;

  const avgEl = document.getElementById('stat-avg-time');
  if (avgEl) avgEl.textContent = `${Math.round(totalMin / 7)} মিনিট`;

  drawWeeklyChart(weekly);
  drawStudyVsPhoneChart();
}

// Pure HTML5 Canvas Weekly Study Hours Bar Chart
function drawWeeklyChart(weekly) {
  const canvas = document.getElementById('weekly-chart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  ctx.clearRect(0, 0, width, height);

  const maxMin = Math.max(...weekly.minutes, 60); // min scale 60 mins
  const barCount = weekly.labels.length;
  const paddingX = 40;
  const paddingBottom = 25;
  const chartHeight = height - paddingBottom - 20;
  const barWidth = Math.min(36, (width - paddingX * 2) / (barCount * 1.8));
  const spacing = (width - paddingX * 2 - barWidth * barCount) / (barCount - 1);

  // Draw Grid Lines
  ctx.strokeStyle = '#232d42';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const y = 20 + (chartHeight / 3) * i;
    ctx.beginPath();
    ctx.moveTo(paddingX - 10, y);
    ctx.lineTo(width - paddingX + 10, y);
    ctx.stroke();

    const labelMin = Math.round(maxMin * (1 - i / 3));
    ctx.fillStyle = '#64748b';
    ctx.font = '10px "Plus Jakarta Sans"';
    ctx.textAlign = 'right';
    ctx.fillText(`${labelMin}m`, paddingX - 14, y + 3);
  }

  // Draw Bars
  weekly.labels.forEach((label, idx) => {
    const val = weekly.minutes[idx];
    const x = paddingX + idx * (barWidth + spacing);
    const barH = (val / maxMin) * chartHeight;
    const y = 20 + chartHeight - barH;

    // Bar Gradient
    const grad = ctx.createLinearGradient(0, y, 0, y + barH);
    grad.addColorStop(0, '#818cf8');
    grad.addColorStop(1, '#4f46e5');

    ctx.fillStyle = grad;
    // Rounded bar top
    ctx.beginPath();
    const r = Math.min(6, barH);
    ctx.moveTo(x, y + barH);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.lineTo(x + barWidth - r, y);
    ctx.quadraticCurveTo(x + barWidth, y, x + barWidth, y + r);
    ctx.lineTo(x + barWidth, y + barH);
    ctx.fill();

    // Day Label
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + barWidth / 2, height - 6);

    // Value on top of bar
    if (val > 0) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px font-mono';
      ctx.fillText(`${val}`, x + barWidth / 2, y - 5);
    }
  });
}

// Dual Canvas Chart: Study Hours vs Phone Screen Time
function drawStudyVsPhoneChart() {
  const canvas = document.getElementById('study-phone-chart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();

  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = rect.height;
  ctx.clearRect(0, 0, width, height);

  const history = window.studyStorage.getStudyVsPhoneHistory(7);
  // Ensure at least past 5-7 days display
  const days = [];
  const dayNames = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const found = history.find(h => h.date === dateStr);
    days.push({
      dateStr,
      label: dayNames[d.getDay()],
      studyHours: found ? found.studyHours : 0,
      phoneHours: found ? found.phoneHours : 0
    });
  }

  const allVals = days.flatMap(d => [d.studyHours, d.phoneHours]);
  const maxVal = Math.max(...allVals, 6);

  const paddingX = 40;
  const paddingBottom = 25;
  const chartHeight = height - paddingBottom - 20;
  const groupCount = days.length;
  const groupWidth = (width - paddingX * 2) / groupCount;
  const barWidth = Math.min(16, (groupWidth - 10) / 2);

  // Draw Grid Lines
  ctx.strokeStyle = '#232d42';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 3; i++) {
    const y = 20 + (chartHeight / 3) * i;
    ctx.beginPath();
    ctx.moveTo(paddingX - 10, y);
    ctx.lineTo(width - paddingX + 10, y);
    ctx.stroke();

    const labelHours = (maxVal * (1 - i / 3)).toFixed(1);
    ctx.fillStyle = '#64748b';
    ctx.font = '10px "Plus Jakarta Sans"';
    ctx.textAlign = 'right';
    ctx.fillText(`${labelHours}h`, paddingX - 14, y + 3);
  }

  // Draw Grouped Bars
  days.forEach((item, idx) => {
    const groupCenterX = paddingX + idx * groupWidth + groupWidth / 2;
    const studyX = groupCenterX - barWidth - 1.5;
    const phoneX = groupCenterX + 1.5;

    // 1. Study Bar (Indigo)
    const studyH = (item.studyHours / maxVal) * chartHeight;
    const studyY = 20 + chartHeight - studyH;

    const gradStudy = ctx.createLinearGradient(0, studyY, 0, studyY + studyH);
    gradStudy.addColorStop(0, '#818cf8');
    gradStudy.addColorStop(1, '#4f46e5');

    ctx.fillStyle = gradStudy;
    ctx.beginPath();
    const r1 = Math.min(4, studyH);
    ctx.moveTo(studyX, studyY + studyH);
    ctx.lineTo(studyX, studyY + r1);
    ctx.quadraticCurveTo(studyX, studyY, studyX + r1, studyY);
    ctx.lineTo(studyX + barWidth - r1, studyY);
    ctx.quadraticCurveTo(studyX + barWidth, studyY, studyX + barWidth, studyY + r1);
    ctx.lineTo(studyX + barWidth, studyY + studyH);
    ctx.fill();

    // 2. Phone Bar (Rose)
    const phoneH = (item.phoneHours / maxVal) * chartHeight;
    const phoneY = 20 + chartHeight - phoneH;

    const gradPhone = ctx.createLinearGradient(0, phoneY, 0, phoneY + phoneH);
    gradPhone.addColorStop(0, '#fb7185');
    gradPhone.addColorStop(1, '#e11d48');

    ctx.fillStyle = gradPhone;
    ctx.beginPath();
    const r2 = Math.min(4, phoneH);
    ctx.moveTo(phoneX, phoneY + phoneH);
    ctx.lineTo(phoneX, phoneY + r2);
    ctx.quadraticCurveTo(phoneX, phoneY, phoneX + r2, phoneY);
    ctx.lineTo(phoneX + barWidth - r2, phoneY);
    ctx.quadraticCurveTo(phoneX + barWidth, phoneY, phoneX + barWidth, phoneY + r2);
    ctx.lineTo(phoneX + barWidth, phoneY + phoneH);
    ctx.fill();

    // Date Label
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "Hind Siliguri", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(item.label, groupCenterX, height - 6);

    // Values on top
    if (item.studyHours > 0) {
      ctx.fillStyle = '#a5b4fc';
      ctx.font = '9px font-mono';
      ctx.fillText(`${item.studyHours}h`, studyX + barWidth / 2, studyY - 4);
    }
    if (item.phoneHours > 0) {
      ctx.fillStyle = '#fda4af';
      ctx.font = '9px font-mono';
      ctx.fillText(`${item.phoneHours}h`, phoneX + barWidth / 2, phoneY - 4);
    }
  });
}

/* ===================================================================
   8. DAILY ACCOUNTABILITY LOGBOOK & PHONE TRACKER
   =================================================================== */

let activeLogSlots = [
  { id: 'slot_1', from: '10:00', to: '13:00', hours: 3.0 },
  { id: 'slot_2', from: '19:00', to: '22:30', hours: 3.5 }
];
let currentLogRating = 4;

function initDailyLog() {
  const dateInput = document.getElementById('log-input-date');
  if (dateInput) {
    const today = window.studyStorage.getTodayDateString();
    dateInput.value = today;
    loadLogForDate(today);

    dateInput.addEventListener('change', () => {
      loadLogForDate(dateInput.value);
    });
  }

  renderSlotsUI();
  updatePhoneDistractionBadge();
  startNightlyCountdownTimer();
  renderDailyLog();
}

function loadLogForDate(dateStr) {
  const existing = window.studyStorage.getDailyLogByDate(dateStr);
  if (existing) {
    document.getElementById('log-input-subjects').value = existing.subjects || '';
    document.getElementById('log-input-details').value = existing.details || '';
    document.getElementById('log-input-phone-hours').value = existing.phoneHours || 0;
    document.getElementById('log-input-phone-minutes').value = existing.phoneMinutes || 0;
    document.getElementById('log-input-phone-note').value = existing.phoneDistractionNote || '';
    document.getElementById('log-input-tomorrow').value = existing.tomorrowGoal || '';
    if (existing.slots && existing.slots.length) {
      activeLogSlots = JSON.parse(JSON.stringify(existing.slots));
    }
    setLogRating(existing.rating || 4);
  } else {
    // Default template for new log
    document.getElementById('log-input-subjects').value = '';
    document.getElementById('log-input-details').value = '';
    document.getElementById('log-input-phone-hours').value = 1;
    document.getElementById('log-input-phone-minutes').value = 15;
    document.getElementById('log-input-phone-note').value = '';
    document.getElementById('log-input-tomorrow').value = '';
    setLogRating(4);
  }
  renderSlotsUI();
  updatePhoneDistractionBadge();
}

function startNightlyCountdownTimer() {
  updateNightlyCountdown();
  setInterval(updateNightlyCountdown, 1000);
}

function updateNightlyCountdown() {
  const now = new Date();
  const currentHour = now.getHours();
  const currentMin = now.getMinutes();
  const currentSec = now.getSeconds();

  const isSubmittedToday = window.studyStorage.isSubmittedToday();

  // Banner elements on Dashboard
  const banner = document.getElementById('nightly-submission-banner');
  const bellIcon = document.getElementById('submission-bell-icon');
  const headline = document.getElementById('submission-headline');
  const statusPill = document.getElementById('submission-status-pill');
  const subtext = document.getElementById('submission-subtext');
  const dashBtn = document.getElementById('dash-submit-btn');

  // Countdown box in Daily Log tab
  const countdownText = document.getElementById('countdown-11pm-text');

  // Check if current time is in the 11 PM - 12 AM submission window (Hour 23)
  const isSubmissionWindow = (currentHour === 23);

  if (isSubmittedToday) {
    const todayLog = window.studyStorage.getDailyLogByDate(window.studyStorage.getTodayDateString());
    if (banner) banner.className = 'p-4 sm:p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden transition-all shadow-lg';
    if (bellIcon) {
      bellIcon.textContent = '✅';
      bellIcon.className = 'w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-xl shrink-0';
    }
    if (headline) headline.textContent = `আজকের হিসাব জমা সম্পন্ন হয়েছে (${todayLog?.submitTime || 'আজকে'})`;
    if (statusPill) {
      statusPill.textContent = todayLog?.isOnTime ? 'সময়মতো জমা ✅' : 'জমা সম্পন্ন';
      statusPill.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
    }
    if (subtext) subtext.textContent = `মোট পড়া: ${todayLog?.totalStudyHours || 0} ঘণ্টা | ফোন: ${todayLog?.phoneHours || 0}h ${todayLog?.phoneMinutes || 0}m | বিষয়: ${todayLog?.subjects || 'নিয়মিত'}`;
    if (dashBtn) dashBtn.innerHTML = '<span>📜 রিপোর্ট দেখুন ও শেয়ার করুন</span>';

    if (countdownText) countdownText.textContent = 'আজকের জমা সম্পন্ন ✅';
  } else if (isSubmissionWindow) {
    // Hour 23: Glowing urgent reminder
    if (banner) banner.className = 'p-4 sm:p-5 rounded-2xl bg-amber-950/40 border border-amber-500/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative overflow-hidden transition-all shadow-xl ring-2 ring-amber-500/30';
    if (bellIcon) {
      bellIcon.textContent = '🚨';
      bellIcon.className = 'w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center justify-center text-xl shrink-0 animate-bounce';
    }
    if (headline) headline.textContent = '🚨 রাত ১১টা - ১২টার জমার সময় চলছে! এখনই জমা দিন';
    if (statusPill) {
      statusPill.textContent = 'উইন্ডো চলমান 🔥';
      statusPill.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse';
    }
    if (subtext) subtext.textContent = 'সময়মতো অন-টাইম ব্যাজ পেতে রাত ১২টা বাজার আগেই আজকের পড়ার হিসাব জমা দিন।';
    if (dashBtn) dashBtn.innerHTML = '<span>⚡ এখনই হিসাব জমা দিন</span>';

    const minsToMidnight = 59 - currentMin;
    const secsToMidnight = 59 - currentSec;
    if (countdownText) countdownText.textContent = `১২টা বাজতে বাকি: ${String(minsToMidnight).padStart(2, '0')}m ${String(secsToMidnight).padStart(2, '0')}s 🔥`;

    // Feature 2: Strict Accountability 11:30 PM penalty trigger
    if (currentMin >= 30) {
      const penaltyCountdown = document.getElementById('penalty-modal-countdown');
      if (penaltyCountdown) {
        penaltyCountdown.textContent = `১২:০০ টার ডেডলাইন পার হতে বাকি: ${String(minsToMidnight).padStart(2, '0')} মিনিট ${String(secsToMidnight).padStart(2, '0')} সেকেন্ড`;
      }
      const currentMinuteKey = `${currentHour}:${currentMin}`;
      if (AppState.lastAlarmHourMin !== currentMinuteKey) {
        AppState.lastAlarmHourMin = currentMinuteKey;
        window.studyAudio?.playWarningAlarm();
        const modal = document.getElementById('strict-penalty-modal');
        if (modal && modal.classList.contains('hidden')) {
          openModal('strict-penalty-modal');
        }
      }
    }
  } else {
    // Before 11 PM or after 12 AM
    let target11 = new Date(now);
    if (currentHour >= 23) {
      target11.setDate(target11.getDate() + 1);
    }
    target11.setHours(23, 0, 0, 0);

    let diffSec = Math.floor((target11 - now) / 1000);
    if (diffSec < 0) diffSec += 86400;

    const h = Math.floor(diffSec / 3600);
    const m = Math.floor((diffSec % 3600) / 60);
    const s = diffSec % 60;

    if (countdownText) countdownText.textContent = `১১টা হতে বাকি: ${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
    if (statusPill) statusPill.textContent = 'জমার সময়: রাত ১১-১২টা';
  }
}

function calculateHoursBetween(fromStr, toStr) {
  if (!fromStr || !toStr) return 0;
  const [fH, fM] = fromStr.split(':').map(Number);
  const [tH, tM] = toStr.split(':').map(Number);

  let fromMins = fH * 60 + fM;
  let toMins = tH * 60 + tM;

  if (toMins < fromMins) {
    toMins += 24 * 60; // Crosses midnight
  }

  const diffMins = toMins - fromMins;
  return Math.round((diffMins / 60) * 10) / 10;
}

window.addStudySlotRow = function(from = '10:00', to = '12:00') {
  const newId = 'slot_' + Date.now();
  const hrs = calculateHoursBetween(from, to);
  activeLogSlots.push({ id: newId, from, to, hours: hrs });
  renderSlotsUI();
};

window.removeStudySlotRow = function(slotId) {
  activeLogSlots = activeLogSlots.filter(s => s.id !== slotId);
  renderSlotsUI();
};

window.updateSlotTime = function(slotId, field, value) {
  const slot = activeLogSlots.find(s => s.id === slotId);
  if (slot) {
    slot[field] = value;
    slot.hours = calculateHoursBetween(slot.from, slot.to);
    renderSlotsUI();
  }
};

function renderSlotsUI() {
  const container = document.getElementById('slots-container');
  if (!container) return;

  if (!activeLogSlots.length) {
    container.innerHTML = `
      <div class="text-center py-3 text-slate-500 text-xs">
        কোনো সেশন যোগ করা নেই। উপরের <strong>"+ সেশন যোগ করুন"</strong> চাপুন।
      </div>
    `;
  } else {
    container.innerHTML = activeLogSlots.map((slot, index) => `
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-dark-card/90 border border-white/[0.06] text-xs">
        <div class="flex items-center gap-2 flex-1">
          <span class="w-6 text-center font-mono text-slate-400 font-bold">#${index + 1}</span>
          <div class="flex items-center gap-1.5 flex-1">
            <span class="text-slate-400">শুরু:</span>
            <input type="time" value="${slot.from}" onchange="updateSlotTime('${slot.id}', 'from', this.value)" class="bg-dark-surface border border-white/[0.08] rounded-lg px-2 py-1 text-slate-200 text-xs font-mono focus:outline-none focus:border-brand-500">
            <span class="text-slate-400">হতে</span>
            <span class="text-slate-400">শেষ:</span>
            <input type="time" value="${slot.to}" onchange="updateSlotTime('${slot.id}', 'to', this.value)" class="bg-dark-surface border border-white/[0.08] rounded-lg px-2 py-1 text-slate-200 text-xs font-mono focus:outline-none focus:border-brand-500">
          </div>
        </div>

        <div class="flex items-center justify-between sm:justify-end gap-3 pl-8 sm:pl-0">
          <span class="font-bold text-brand-400 font-mono">${slot.hours.toFixed(1)} ঘণ্টা (${Math.round(slot.hours * 60)} মি.)</span>
          <button type="button" onclick="removeStudySlotRow('${slot.id}')" class="p-1 rounded hover:bg-dark-hover text-rose-400" title="সেশন মুছুন">✕</button>
        </div>
      </div>
    `).join('');
  }

  const totalHours = activeLogSlots.reduce((sum, s) => sum + s.hours, 0);
  const totalMins = Math.round(totalHours * 60);
  const totalDisplay = document.getElementById('slots-total-display');
  if (totalDisplay) {
    totalDisplay.textContent = `${totalHours.toFixed(1)} ঘণ্টা (${totalMins} মিনিট)`;
  }
}

window.autoFillFromPomodoro = function() {
  const stats = window.studyStorage.stats;
  const mins = stats.studyMinutesToday || 0;
  if (mins <= 0) {
    showToast('আজকে এখনো পোমোডোরো সেশন সম্পন্ন হয়নি! সময় ম্যানুয়ালি দিন।', 'warning');
    return;
  }

  const hrs = Math.round((mins / 60) * 10) / 10;
  activeLogSlots = [
    { id: 'pomo_slot_' + Date.now(), from: '10:00', to: '14:00', hours: hrs }
  ];
  renderSlotsUI();
  showToast(`পোমোডোরো থেকে ${mins} মিনিট (${hrs} ঘণ্টা) সময় অটো-লোড হয়েছে!`, 'success');
};

window.updatePhoneDistractionBadge = function() {
  const h = parseInt(document.getElementById('log-input-phone-hours')?.value || 0, 10);
  const m = parseInt(document.getElementById('log-input-phone-minutes')?.value || 0, 10);
  const totalMins = (h * 60) + m;

  const badge = document.getElementById('phone-distraction-badge');
  if (!badge) return;

  if (totalMins <= 60) {
    badge.textContent = '🟢 নিয়ন্ত্রিত (দারুণ!)';
    badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30';
  } else if (totalMins <= 150) {
    badge.textContent = '🟡 মাঝারি ব্যবহার';
    badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30';
  } else {
    badge.textContent = '🔴 অতিরিক্ত ব্যবহার! সতর্ক হোন';
    badge.className = 'text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 animate-pulse';
  }
};

window.setLogRating = function(rating) {
  currentLogRating = rating;
  const starsContainer = document.getElementById('log-rating-stars');
  const ratingText = document.getElementById('log-rating-text');
  if (!starsContainer) return;

  const buttons = starsContainer.querySelectorAll('.star-btn');
  buttons.forEach((btn, idx) => {
    if (idx < rating) {
      btn.className = 'star-btn text-2xl text-amber-400 hover:scale-110 transition';
    } else {
      btn.className = 'star-btn text-2xl text-slate-600 hover:scale-110 transition';
    }
  });

  const labels = ['', '১/৫ (খুব অসন্তোষজনক)', '২/৫ (উন্নতি দরকার)', '৩/৫ (মোটামুটি)', '৪/৫ (খুব ভালো)', '৫/৫ (অসাধারণ ও সেরা দিন!)'];
  if (ratingText) ratingText.textContent = labels[rating] || `${rating}/৫`;
};

window.handleSaveDailyLog = function(e) {
  e.preventDefault();

  const date = document.getElementById('log-input-date').value;
  const subjects = document.getElementById('log-input-subjects').value.trim();
  const details = document.getElementById('log-input-details').value.trim();
  const phoneHours = parseInt(document.getElementById('log-input-phone-hours').value || 0, 10);
  const phoneMinutes = parseInt(document.getElementById('log-input-phone-minutes').value || 0, 10);
  const phoneDistractionNote = document.getElementById('log-input-phone-note').value.trim();
  const tomorrowGoal = document.getElementById('log-input-tomorrow').value.trim();

  const totalStudyHours = activeLogSlots.reduce((sum, s) => sum + s.hours, 0);

  if (!subjects || !details) {
    showToast('দয়া করে বিষয় এবং কী কী পড়েছেন তা লিখুন!', 'warning');
    return;
  }

  const saved = window.studyStorage.saveDailyLog({
    date,
    subjects,
    details,
    slots: activeLogSlots,
    totalStudyHours,
    phoneHours,
    phoneMinutes,
    phoneDistractionNote,
    rating: currentLogRating,
    tomorrowGoal
  });

  if (window.studyAudio) window.studyAudio.playChime();

  if (saved.isOnTime) {
    showToast('🎉 অসাধারণ! রাত ১১-১২টার মধ্যে সময়মতো রিপোর্ট জমা হয়েছে (On-Time Badge অর্জিত)!', 'success');
  } else {
    showToast('আজকের পড়ার রিপোর্ট সফলভাবে সংরক্ষিত হয়েছে!', 'success');
  }

  renderDailyLog();
  renderDashboard();
  renderAnalytics();
};

window.shareDailyLogWhatsApp = function(logId) {
  const log = window.studyStorage.getDailyLogs().find(l => l.id === logId);
  if (!log) return;

  const slotsText = log.slots && log.slots.length 
    ? log.slots.map(s => `   • ${s.from} - ${s.to} (${s.hours.toFixed(1)} ঘণ্টা)`).join('\n')
    : `   • মোট: ${log.totalStudyHours} ঘণ্টা`;

  const onTimeText = log.isOnTime ? 'সময়মতো জমা (রাত ১১-১২টা) ✅' : `জমা: ${log.submitTime || 'আজকে'}`;

  const message = 
`📚 *দৈনিক অধ্যয়ন রিপোর্ট (Daily Study Report)*
📅 তারিখ: ${log.date}
⏰ স্ট্যাটাস: ${onTimeText}
-------------------------------------
⏱️ *মোট পড়ার সময়:* ${log.totalStudyHours} ঘণ্টা
${slotsText}

📱 *ফোন ব্যবহারের সময়:* ${log.phoneHours} ঘণ্টা ${log.phoneMinutes} মিনিট
${log.phoneDistractionNote ? `   (নোট: ${log.phoneDistractionNote})` : ''}

🎯 *পঠিত বিষয়সমূহ:* ${log.subjects}
📝 *পড়ার সারসংক্ষেপ:*
${log.details}

⭐ *আত্মমূল্যায়ন রেটিং:* ${log.rating}/৫
🚀 *আগামীকালের লক্ষ্য:* ${log.tomorrowGoal || 'সিলেবাস সম্পন্ন করা'}
-------------------------------------
_StudyRoom Pro থেকে প্রস্তুতকৃত_`;

  navigator.clipboard.writeText(message).then(() => {
    showToast('হোয়াটসঅ্যাপ বা অভিভাবককে পাঠানোর জন্য রিপোর্ট টেক্সট কপি হয়েছে! 📋', 'success');
  }).catch(() => {
    showToast('ক্লিপবোর্ডে কপি করতে ব্যর্থ হয়েছে!', 'error');
  });
};

function renderDailyLog() {
  const logs = window.studyStorage.getDailyLogs();
  const countEl = document.getElementById('log-total-count');
  if (countEl) countEl.textContent = logs.length;

  // Update today's stat widgets
  const today = window.studyStorage.getTodayDateString();
  const todayLog = window.studyStorage.getDailyLogByDate(today);

  const studyEl = document.getElementById('log-stat-study');
  const phoneEl = document.getElementById('log-stat-phone');
  const ontimeEl = document.getElementById('log-stat-ontime');

  if (todayLog) {
    if (studyEl) studyEl.textContent = `${todayLog.totalStudyHours} ঘণ্টা`;
    if (phoneEl) phoneEl.textContent = `${todayLog.phoneHours}h ${todayLog.phoneMinutes}m`;
    if (ontimeEl) {
      ontimeEl.textContent = todayLog.isOnTime ? 'সময়মতো জমা ✅' : 'জমা দেওয়া হয়েছে';
      ontimeEl.className = 'text-sm font-bold text-emerald-400 mt-1 block';
    }
  } else {
    if (studyEl) studyEl.textContent = '0.0 ঘণ্টা';
    if (phoneEl) phoneEl.textContent = '0 মি.';
    if (ontimeEl) {
      ontimeEl.textContent = 'বাকি আছে ⏳ (১১-১২টা)';
      ontimeEl.className = 'text-sm font-bold text-amber-400 mt-1 block';
    }
  }

  // Render History List
  const list = document.getElementById('daily-logs-list');
  if (!list) return;

  if (!logs.length) {
    list.innerHTML = '<div class="p-8 text-center text-xs text-slate-500 bg-dark-card border border-white/[0.06] rounded-2xl">এখনো কোনো রিপোর্ট জমা দেওয়া হয়নি।</div>';
    return;
  }

  list.innerHTML = logs.map(l => {
    const onTimeBadge = l.isOnTime 
      ? '<span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">সময়মতো জমা (১১:০০-১২:০০) ✅</span>'
      : `<span class="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">জমা: ${l.submitTime || 'রেগুলার'}</span>`;

    const stars = '★'.repeat(l.rating || 3) + '☆'.repeat(5 - (l.rating || 3));

    // Slots formatted
    const slotsHTML = (l.slots && l.slots.length) 
      ? l.slots.map(s => `<span class="px-2 py-0.5 rounded bg-dark-surface border border-white/[0.06] text-[11px] font-mono text-slate-300">${s.from} - ${s.to} (${s.hours}h)</span>`).join(' ')
      : `<span class="text-[11px] text-slate-400 font-mono">${l.totalStudyHours} ঘণ্টা</span>`;

    return `
      <div class="p-5 rounded-2xl bg-dark-card border border-white/[0.06] hover:border-white/[0.12] transition flex flex-col justify-between space-y-4">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
          <div class="flex items-center gap-3">
            <span class="text-base font-extrabold text-white font-mono">${l.date}</span>
            ${onTimeBadge}
          </div>
          <div class="text-amber-400 text-sm tracking-wider font-bold">
            ${stars}
          </div>
        </div>

        <!-- Metrics comparison bar -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-dark-surface/40 border border-white/[0.06] text-xs">
          <div class="flex items-center justify-between">
            <span class="text-slate-400">⏱️ মোট পড়ার সময়:</span>
            <span class="font-extrabold text-brand-400 font-mono text-sm">${l.totalStudyHours} ঘণ্টা</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-slate-400">📱 ফোন ব্যবহারের সময়:</span>
            <span class="font-extrabold text-rose-400 font-mono text-sm">${l.phoneHours}h ${l.phoneMinutes}m</span>
          </div>
        </div>

        <div>
          <span class="text-[11px] font-bold text-slate-400 block mb-1">পড়ার সময়সূচি (Slots):</span>
          <div class="flex flex-wrap gap-1.5">
            ${slotsHTML}
          </div>
        </div>

        <div>
          <span class="text-[11px] font-bold text-brand-400 block mb-1">বিষয় ও অধ্যায়:</span>
          <p class="text-xs font-semibold text-slate-200">${escapeHTML(l.subjects)}</p>
          <p class="text-xs text-slate-300 mt-1 whitespace-pre-wrap leading-relaxed">${escapeHTML(l.details)}</p>
        </div>

        ${l.phoneDistractionNote ? `
          <div class="text-xs text-slate-400 bg-rose-500/10 p-2.5 rounded-xl border border-rose-500/20">
            <span class="text-rose-300 font-bold">ফোন ব্যবহারের নোট:</span> ${escapeHTML(l.phoneDistractionNote)}
          </div>
        ` : ''}

        ${l.tomorrowGoal ? `
          <div class="text-xs text-slate-400 bg-indigo-500/10 p-2.5 rounded-xl border border-indigo-500/20">
            <span class="text-indigo-300 font-bold">আগামীকালের লক্ষ্য:</span> ${escapeHTML(l.tomorrowGoal)}
          </div>
        ` : ''}

        <div class="pt-3 border-t border-white/[0.06] flex items-center justify-between">
          <button onclick="shareDailyLogWhatsApp('${l.id}')" class="px-3.5 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-bold transition flex items-center gap-1.5">
            <span>WhatsApp / টিউটরকে পাঠান 📱</span>
          </button>
          <button onclick="deleteDailyLogItem('${l.id}')" class="text-xs text-rose-400/70 hover:text-rose-400">মুছুন</button>
        </div>
      </div>
    `;
  }).join('');
}

window.deleteDailyLogItem = function(logId) {
  window.studyStorage.deleteDailyLog(logId);
  renderDailyLog();
  renderDashboard();
  renderAnalytics();
  showToast('লগ এন্ট্রি মুছে ফেলা হয়েছে।', 'info');
};

window.resetLogForm = function() {
  document.getElementById('daily-log-form').reset();
  activeLogSlots = [
    { id: 'slot_1', from: '10:00', to: '13:00', hours: 3.0 }
  ];
  renderSlotsUI();
  setLogRating(4);
  updatePhoneDistractionBadge();
};
window.exportUserData = function() {
  const json = window.studyStorage.exportJSON();
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `StudyRoom_Backup_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('আপনার ব্যাকআপ ফাইল ডাউনলোড সম্পন্ন হয়েছে!', 'success');
};

/* ===================================================================
   8. AMBIENT LO-FI SOUNDS ENGINE CONTROLS
   =================================================================== */

function initAmbientControls() {
  const menuBtn = document.getElementById('ambient-menu-btn');
  const dropdown = document.getElementById('ambient-dropdown');
  const stopBtn = document.getElementById('ambient-stop-btn');
  const volumeSlider = document.getElementById('ambient-volume');
  const label = document.getElementById('ambient-current-label');

  if (menuBtn && dropdown) {
    menuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      dropdown.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
      if (!dropdown.contains(e.target) && e.target !== menuBtn) {
        dropdown.classList.add('hidden');
      }
    });
  }

  // Ambient sound options
  document.querySelectorAll('.ambient-option').forEach(btn => {
    btn.addEventListener('click', () => {
      const soundType = btn.dataset.sound;
      window.studyAudio.playAmbient(soundType);

      // UI indicators
      document.querySelectorAll('.ambient-option .indicator').forEach(i => i.classList.add('hidden'));
      btn.querySelector('.indicator').classList.remove('hidden');

      const names = {
        rain: '🌧️ বৃষ্টি',
        white: '📻 হোয়াইট নয়েজ',
        stream: '🌊 জলতরঙ্গ',
        binaural: '🧠 আলফা ওয়েভ'
      };

      if (label) label.textContent = names[soundType] || 'Ambient Active';
      showToast(`পরিবেশীয় সাউন্ড চালু: ${names[soundType]}`, 'info');
    });
  });

  if (stopBtn) {
    stopBtn.addEventListener('click', () => {
      window.studyAudio.stopAmbient();
      document.querySelectorAll('.ambient-option .indicator').forEach(i => i.classList.add('hidden'));
      if (label) label.textContent = 'Ambient Off';
      showToast('সাউন্ড বন্ধ করা হয়েছে।', 'info');
    });
  }

  if (volumeSlider) {
    volumeSlider.addEventListener('input', (e) => {
      window.studyAudio.setVolume(parseFloat(e.target.value));
    });
  }
}

/* ===================================================================
   9. MODALS, TOASTS & HOTKEYS
   =================================================================== */

window.openModal = function(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('hidden');
};

window.closeModal = function(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.add('hidden');
};

window.showToast = function(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const typeColors = {
    success: 'bg-emerald-600/90 text-white border-emerald-500',
    error: 'bg-rose-600/90 text-white border-rose-500',
    warning: 'bg-amber-600/90 text-white border-amber-500',
    info: 'bg-dark-card text-slate-200 border-white/[0.08]'
  };

  toast.className = `toast-item px-4 py-3 rounded-xl border shadow-2xl text-xs font-semibold backdrop-blur-md flex items-center gap-2 pointer-events-auto ${typeColors[type] || typeColors.info}`;
  toast.innerHTML = `
    <span>${message}</span>
    <button onclick="this.parentElement.remove()" class="ml-2 text-slate-400 hover:text-white">✕</button>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 4000);
};

// Keyboard Shortcuts (Space for timer, Esc for Zen/Modals)
function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Avoid triggering shortcuts when typing in inputs/textareas
    const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);

    if (e.key === ' ' && !isTyping) {
      e.preventDefault();
      toggleTimer();
    }

    if (e.key === 'Escape') {
      closeZenMode();
      ['firebase-modal', 'task-modal', 'flashcard-modal', 'note-modal', 'exam-modal', 'quiz-modal', 'formula-modal', 'ai-modal', 'strict-penalty-modal'].forEach(id => closeModal(id));
    }
  });

  // Firebase button open
  const openFbBtn = document.getElementById('open-firebase-btn');
  if (openFbBtn) {
    openFbBtn.addEventListener('click', () => openModal('firebase-modal'));
  }
}

// Utility: HTML escape
function escapeHTML(str) {
  if (!str) return '';
  return str.replace(/[&<>'"]/g, tag => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#39;',
    '"': '&quot;'
  }[tag] || tag));
}

/* ===================================================================
   8. SYLLABUS & IMAGE OCR MODULE
   =================================================================== */

let selectedOCRFile = null;

function initSyllabusAndOCR() {
  renderSyllabus();
}

function renderSyllabus() {
  renderExamCards();
  renderSyllabusSubjectDropdown();
  renderSyllabusChapters();
}

function renderExamCards() {
  const container = document.getElementById('exam-countdown-cards');
  if (!container) return;
  const exams = window.studyStorage.getExams();
  if (exams.length === 0) {
    container.innerHTML = `
      <div class="col-span-full p-4 rounded-xl bg-dark-surface/50 border border-white/[0.06] text-center text-slate-400 text-xs font-bengali">
        কোনো আসন্ন পরীক্ষা নির্ধারিত নেই। উপরে <strong>+ নতুন পরীক্ষা যোগ করুন</strong> বাটনে ক্লিক করে পরীক্ষার তারিখ সেট করুন।
      </div>
    `;
    return;
  }

  const now = new Date();
  container.innerHTML = exams.map(exam => {
    const targetDate = new Date(exam.date + 'T00:00:00');
    const diffTime = targetDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const isPast = diffDays < 0;
    const isToday = diffDays === 0;

    let badgeClass = 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
    let daysText = `${diffDays} দিন বাকি`;
    if (isPast) {
      badgeClass = 'bg-slate-700/50 text-slate-400 border-slate-600';
      daysText = 'পরীক্ষা শেষ';
    } else if (isToday) {
      badgeClass = 'bg-rose-500/20 text-rose-300 border-rose-500/30 animate-pulse';
      daysText = 'আজকে পরীক্ষা! 🔥';
    } else if (diffDays <= 7) {
      badgeClass = 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    }

    return `
      <div class="p-4 rounded-xl bg-dark-card border border-white/[0.06] flex items-center justify-between gap-3 hover:border-emerald-500/30 transition">
        <div class="space-y-1">
          <div class="flex items-center gap-2">
            <span class="text-sm font-bold text-white font-bengali">${escapeHTML(exam.title)}</span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full border ${badgeClass}">${daysText}</span>
          </div>
          <div class="text-xs text-slate-400 font-bengali">
            বিষয়: <span class="text-slate-300 font-semibold">${escapeHTML(exam.subject || 'সাধারণ')}</span>
            ${exam.targetScore ? ` | টার্গেট: <span class="text-emerald-400 font-semibold">${escapeHTML(exam.targetScore)}</span>` : ''}
          </div>
          <div class="text-[11px] text-slate-500 font-mono">📅 ${exam.date}</div>
        </div>
        <button onclick="deleteExamItem('${exam.id}')" class="p-2 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition" title="মুছে ফেলুন">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      </div>
    `;
  }).join('');
}

function renderSyllabusSubjectDropdown() {
  const select = document.getElementById('syllabus-subject-select');
  if (!select) return;
  const syllabus = window.studyStorage.getSyllabus();
  const subjects = Object.keys(syllabus);

  if (!subjects.includes(AppState.syllabus.selectedSubject)) {
    AppState.syllabus.selectedSubject = subjects[0] || 'পদার্থবিজ্ঞান ১ম পত্র';
  }

  select.innerHTML = subjects.map(s => `
    <option value="${escapeHTML(s)}" ${s === AppState.syllabus.selectedSubject ? 'selected' : ''}>${escapeHTML(s)}</option>
  `).join('');
}

window.promptNewSubject = function() {
  const name = prompt('নতুন বিষয়ের নাম লিখুন:');
  if (name && name.trim()) {
    const trimmed = name.trim();
    const syllabus = window.studyStorage.getSyllabus();
    if (!syllabus[trimmed]) {
      syllabus[trimmed] = [];
      window.studyStorage.saveSyllabus(syllabus);
    }
    AppState.syllabus.selectedSubject = trimmed;
    renderSyllabus();
    showToast(`"${trimmed}" বিষয়টি সিলেবাসে যোগ করা হয়েছে!`, 'success');
  }
};

window.renderSyllabusChapters = function() {
  const select = document.getElementById('syllabus-subject-select');
  if (select) {
    AppState.syllabus.selectedSubject = select.value;
  }
  const currentSub = AppState.syllabus.selectedSubject;
  const chapters = window.studyStorage.getChapters(currentSub);
  const container = document.getElementById('syllabus-chapters-list');
  const percentEl = document.getElementById('syllabus-progress-percent');
  const barEl = document.getElementById('syllabus-progress-bar');
  const countEl = document.getElementById('syllabus-progress-count');

  const total = chapters.length;
  const completed = chapters.filter(c => c.completed).length;
  const pct = total === 0 ? 0 : Math.round((completed / total) * 100);

  if (percentEl) percentEl.textContent = `${pct}%`;
  if (barEl) barEl.style.width = `${pct}%`;
  if (countEl) countEl.textContent = `${completed}/${total}`;

  if (!container) return;

  if (chapters.length === 0) {
    container.innerHTML = `
      <div class="p-6 rounded-xl bg-dark-surface/40 border border-white/[0.06] text-center text-slate-400 text-xs font-bengali">
        এই বিষয়ে এখনো কোনো অধ্যায় যুক্ত করা হয়নি।<br>
        উপরের <strong>ক্যামেরা আইকন</strong> দিয়ে সিলেবাসের ছবি স্ক্যান করুন অথবা নিচে অধ্যায়ের নাম লিখে <strong>+ যোগ করুন</strong> বাটনে ক্লিক করুন।
      </div>
    `;
    return;
  }

  container.innerHTML = chapters.map(ch => `
    <div class="p-3 sm:p-3.5 rounded-xl bg-dark-card border ${ch.completed ? 'border-emerald-500/30 bg-emerald-950/10' : 'border-white/[0.06]'} flex items-center justify-between gap-3 group transition">
      <label class="flex items-center gap-3 cursor-pointer flex-1">
        <input type="checkbox" ${ch.completed ? 'checked' : ''} onchange="handleToggleChapter('${escapeHTML(currentSub)}', '${ch.id}')" class="w-4 h-4 rounded border-slate-600 text-brand-600 focus:ring-0 focus:ring-offset-0 cursor-pointer">
        <span class="text-xs font-semibold ${ch.completed ? 'line-through text-slate-500' : 'text-slate-200'} font-bengali transition">${escapeHTML(ch.title)}</span>
      </label>
      <div class="flex items-center gap-2">
        ${ch.completed ? '<span class="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">সম্পন্ন ✓</span>' : ''}
        <button onclick="handleDeleteChapter('${escapeHTML(currentSub)}', '${ch.id}')" class="opacity-0 group-hover:opacity-100 p-1.5 text-slate-500 hover:text-rose-400 rounded transition" title="মুছে ফেলুন">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      </div>
    </div>
  `).join('');
};

window.handleManualAddChapter = function() {
  const input = document.getElementById('manual-chapter-title');
  if (!input) return;
  const title = input.value.trim();
  if (!title) return;
  const subject = AppState.syllabus.selectedSubject;
  window.studyStorage.addChapter(subject, title);
  input.value = '';
  window.renderSyllabusChapters();
  showToast('নতুন অধ্যায় সফলভাবে যোগ হয়েছে!', 'success');
};

window.handleToggleChapter = function(subject, id) {
  const completed = window.studyStorage.toggleChapter(subject, id);
  if (completed) {
    window.studyStorage.addXP(25, 'অধ্যায় সম্পন্ন');
    window.studyAudio?.playBadgeSound();
    showToast('অভিনন্দন! অধ্যায় সমাপ্ত হয়েছে (+২৫ XP)', 'success');
  }
  window.renderSyllabusChapters();
  renderGamification();
  updateGamificationHeader();
};

window.handleDeleteChapter = function(subject, id) {
  window.studyStorage.deleteChapter(subject, id);
  window.renderSyllabusChapters();
  showToast('অধ্যায় মুছে ফেলা হয়েছে।', 'info');
};

window.handleCreateExam = function(e) {
  e.preventDefault();
  const title = document.getElementById('exam-input-title')?.value.trim();
  const subject = document.getElementById('exam-input-subject')?.value.trim();
  const targetScore = document.getElementById('exam-input-target')?.value.trim();
  const date = document.getElementById('exam-input-date')?.value;

  if (!title || !date) return;
  window.studyStorage.addExam({ title, subject, targetScore, date });
  document.getElementById('new-exam-form')?.reset();
  closeModal('exam-modal');
  renderExamCards();
  showToast('নতুন পরীক্ষা ও কাউন্টডাউন সেট করা হয়েছে!', 'success');
};

window.deleteExamItem = function(id) {
  window.studyStorage.deleteExam(id);
  renderExamCards();
  showToast('পরীক্ষা তালিকা থেকে মুছে ফেলা হয়েছে।', 'info');
};

// Image-to-Syllabus OCR
window.handleSyllabusImageSelect = function(e) {
  const file = e.target.files[0];
  if (!file) return;
  selectedOCRFile = file;
  const label = document.getElementById('ocr-file-label');
  const btn = document.getElementById('ocr-scan-btn');
  if (label) label.textContent = `📷 নির্বাচিত: ${file.name}`;
  if (btn) btn.disabled = false;
  showToast('ছবি নির্বাচিত হয়েছে। এবার "🔍 স্ক্যান শুরু করুন" বাটনে চাপুন।', 'info');
};

window.runSyllabusOCR = async function() {
  if (!selectedOCRFile) {
    showToast('প্রথমে একটি ছবি নির্বাচন করুন!', 'warning');
    return;
  }

  const progressContainer = document.getElementById('ocr-progress-container');
  const progressBar = document.getElementById('ocr-progress-bar');
  const progressStatus = document.getElementById('ocr-status-text');
  const progressPercent = document.getElementById('ocr-percent-text');
  const resultDrawer = document.getElementById('ocr-result-drawer');
  const detectedTextArea = document.getElementById('ocr-detected-text');
  const scanBtn = document.getElementById('ocr-scan-btn');

  if (progressContainer) progressContainer.classList.remove('hidden');
  if (resultDrawer) resultDrawer.classList.add('hidden');
  if (scanBtn) scanBtn.disabled = true;

  try {
    if (typeof Tesseract === 'undefined') {
      throw new Error('Tesseract OCR লাইব্রেরি লোড হয়নি। ইন্টারনেট সংযোগ চেক করুন।');
    }

    if (progressStatus) progressStatus.textContent = 'Tesseract OCR ইঞ্জিন প্রস্তুত হচ্ছে...';
    if (progressBar) progressBar.style.width = '15%';
    if (progressPercent) progressPercent.textContent = '15%';

    const worker = await Tesseract.createWorker(['eng', 'ben'], 1, {
      logger: m => {
        if (m.status === 'recognizing text') {
          const pct = Math.round((m.progress || 0) * 100);
          if (progressStatus) progressStatus.textContent = `টেক্সট রিকগনিশন চলছে (${pct}%)...`;
          if (progressBar) progressBar.style.width = `${pct}%`;
          if (progressPercent) progressPercent.textContent = `${pct}%`;
        } else if (m.status) {
          if (progressStatus) progressStatus.textContent = `${m.status}...`;
        }
      }
    });

    const ret = await worker.recognize(selectedOCRFile);
    await worker.terminate();

    const rawText = ret.data.text || '';
    // Clean and split lines
    const lines = rawText.split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 2 && !l.match(/^(page|\d+$)/i));

    if (lines.length === 0) {
      if (progressStatus) progressStatus.textContent = 'কোনো স্পষ্ট পাঠযোগ্য টেক্সট পাওয়া যায়নি!';
      showToast('ছবিটি থেকে কোনো স্পষ্ট অধ্যায়ের লেখা পাওয়া যায়নি। পরিষ্কার ছবি দিন।', 'warning');
      if (scanBtn) scanBtn.disabled = false;
      return;
    }

    if (progressStatus) progressStatus.textContent = 'স্ক্যানিং সফল হয়েছে! অধ্যায়গুলো নিচে প্রদর্শিত হয়েছে।';
    if (progressBar) progressBar.style.width = '100%';
    if (progressPercent) progressPercent.textContent = '100%';

    if (detectedTextArea) {
      detectedTextArea.value = lines.join('\n');
    }
    if (resultDrawer) resultDrawer.classList.remove('hidden');
    if (scanBtn) scanBtn.disabled = false;

    showToast(`সফলভাবে ${lines.length}টি অধ্যায়/লাইন শনাক্ত হয়েছে!`, 'success');
  } catch (err) {
    console.error('OCR Error:', err);
    if (progressStatus) progressStatus.textContent = 'OCR ত্রুটি: ' + err.message;
    showToast('OCR প্রসেসিংয়ে সমস্যা হয়েছে: ' + err.message, 'error');
    if (scanBtn) scanBtn.disabled = false;
  }
};

window.confirmAndAddOCRChapters = function() {
  const detectedTextArea = document.getElementById('ocr-detected-text');
  if (!detectedTextArea) return;
  const rawText = detectedTextArea.value.trim();
  if (!rawText) return;

  const currentSub = AppState.syllabus.selectedSubject;
  const count = window.studyStorage.addChaptersFromOCR(currentSub, rawText);

  window.discardOCRResult();
  window.renderSyllabusChapters();
  window.studyStorage.addXP(count * 10, 'সিলেবাস স্ক্যান ও যোগ');
  renderGamification();
  updateGamificationHeader();
  showToast(`অভিনন্দন! ${count}টি অধ্যায় "${currentSub}" সিলেবাসে যুক্ত হয়েছে।`, 'success');
};

window.discardOCRResult = function() {
  selectedOCRFile = null;
  const label = document.getElementById('ocr-file-label');
  const btn = document.getElementById('ocr-scan-btn');
  const progressContainer = document.getElementById('ocr-progress-container');
  const resultDrawer = document.getElementById('ocr-result-drawer');
  const input = document.getElementById('syllabus-image-input');

  if (label) label.textContent = 'সিলেবাসের ছবি নির্বাচন করুন (PNG/JPG)';
  if (btn) btn.disabled = true;
  if (progressContainer) progressContainer.classList.add('hidden');
  if (resultDrawer) resultDrawer.classList.add('hidden');
  if (input) input.value = '';
};

/* ===================================================================
   9. MCQ QUIZ & MODEL TEST MODULE
   =================================================================== */

let quizTimerInterval = null;

function initQuizEngine() {
  renderQuizView();
}

function renderQuizView() {
  const questions = window.studyStorage.getQuizQuestions();
  const countEl = document.getElementById('quiz-total-count');
  if (countEl) countEl.textContent = questions.length;

  const list = document.getElementById('quiz-questions-list');
  if (!list) return;

  if (questions.length === 0) {
    list.innerHTML = `
      <div class="p-6 rounded-xl bg-dark-surface/40 border border-white/[0.06] text-center text-slate-400 text-xs font-bengali">
        প্রশ্নব্যাংক খালি রয়েছে। উপরে <strong>+ প্রশ্ন তৈরি</strong> বাটনে ক্লিক করে প্রশ্ন যোগ করুন।
      </div>
    `;
    return;
  }

  list.innerHTML = questions.map((q, idx) => `
    <div class="p-4 rounded-xl bg-dark-card border border-white/[0.06] hover:border-brand-500/30 transition flex items-start justify-between gap-3">
      <div class="space-y-1.5 flex-1">
        <div class="flex items-center gap-2">
          <span class="text-xs font-bold text-brand-400 font-mono">#${idx + 1}</span>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-500/10 text-brand-300 border border-brand-500/20">${escapeHTML(q.subject || 'সাধারণ')}</span>
        </div>
        <p class="text-xs font-bold text-white font-bengali leading-relaxed">${escapeHTML(q.question)}</p>
        <div class="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1">
          ${q.options.map((opt, i) => `
            <div class="${i === q.correctIndex ? 'text-emerald-400 font-semibold' : ''}">
              ${String.fromCharCode(65 + i)}. ${escapeHTML(opt)} ${i === q.correctIndex ? '✓' : ''}
            </div>
          `).join('')}
        </div>
        ${q.explanation ? `<div class="text-[11px] text-slate-500 font-bengali italic pt-1">💡 ব্যাখ্যা: ${escapeHTML(q.explanation)}</div>` : ''}
      </div>
      <button onclick="deleteQuizItem('${q.id}')" class="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition" title="মুছে ফেলুন">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
      </button>
    </div>
  `).join('');
}

window.startModelTest = function(count = 5) {
  const allQuestions = window.studyStorage.getQuizQuestions();
  if (allQuestions.length === 0) {
    showToast('কোনো প্রশ্ন নেই! প্রথমে প্রশ্নব্যাংকে প্রশ্ন যোগ করুন।', 'warning');
    return;
  }

  // Shuffle and slice
  const shuffled = [...allQuestions].sort(() => 0.5 - Math.random());
  AppState.quiz.activeQuestions = shuffled.slice(0, Math.min(count, shuffled.length));
  AppState.quiz.currentIndex = 0;
  AppState.quiz.score = 0;
  AppState.quiz.userAnswers = [];
  AppState.quiz.inProgress = true;

  document.getElementById('quiz-results-card')?.classList.add('hidden');
  document.getElementById('quiz-arena')?.classList.remove('hidden');

  renderCurrentQuizQuestion();
  startQuizTimer(45);
};

function startQuizTimer(seconds = 45) {
  clearInterval(quizTimerInterval);
  let remaining = seconds;
  const display = document.getElementById('quiz-timer-display');
  if (display) display.textContent = `00:${String(remaining).padStart(2, '0')}`;

  quizTimerInterval = setInterval(() => {
    remaining--;
    if (display) display.textContent = `00:${String(Math.max(0, remaining)).padStart(2, '0')}`;
    if (remaining <= 0) {
      clearInterval(quizTimerInterval);
      handleQuizTimeout();
    }
  }, 1000);
}

function handleQuizTimeout() {
  showToast('সময় শেষ হয়ে গেছে!', 'warning');
  window.handleSelectQuizOption(-1);
}

function renderCurrentQuizQuestion() {
  const current = AppState.quiz.activeQuestions[AppState.quiz.currentIndex];
  if (!current) {
    finishModelTest();
    return;
  }

  const idxEl = document.getElementById('quiz-question-index');
  const subEl = document.getElementById('quiz-subject-badge');
  const qEl = document.getElementById('quiz-question-text');
  const optsContainer = document.getElementById('quiz-options-grid');
  const feedbackBox = document.getElementById('quiz-feedback-box');
  const nextBtn = document.getElementById('quiz-next-btn');

  if (idxEl) idxEl.textContent = `প্রশ্ন ${AppState.quiz.currentIndex + 1} / ${AppState.quiz.activeQuestions.length}`;
  if (subEl) subEl.textContent = current.subject || 'সাধারণ';
  if (qEl) qEl.textContent = current.question;
  if (feedbackBox) feedbackBox.classList.add('hidden');
  if (nextBtn) {
    nextBtn.textContent = (AppState.quiz.currentIndex === AppState.quiz.activeQuestions.length - 1) ? 'টেস্ট সমাপ্ত করুন ✓' : 'পরের প্রশ্ন →';
    nextBtn.disabled = true;
    nextBtn.classList.add('opacity-50');
  }

  if (!optsContainer) return;

  optsContainer.innerHTML = current.options.map((opt, i) => `
    <button onclick="handleSelectQuizOption(${i})" class="quiz-option-btn w-full p-4 rounded-xl bg-dark-surface/60 hover:bg-dark-hover border border-white/[0.06] text-left text-xs font-semibold text-slate-200 transition flex items-center justify-between group" data-idx="${i}">
      <span class="flex items-center gap-2.5">
        <span class="w-6 h-6 rounded-lg bg-dark-card border border-white/[0.08] text-brand-400 group-hover:border-brand-500/50 flex items-center justify-center font-mono font-bold text-xs">${String.fromCharCode(65 + i)}</span>
        <span class="font-bengali">${escapeHTML(opt)}</span>
      </span>
      <span class="quiz-indicator text-sm"></span>
    </button>
  `).join('');
}

window.handleSelectQuizOption = function(selectedIndex) {
  clearInterval(quizTimerInterval);
  const current = AppState.quiz.activeQuestions[AppState.quiz.currentIndex];
  if (!current) return;

  const buttons = document.querySelectorAll('.quiz-option-btn');
  buttons.forEach(b => b.disabled = true);

  const isCorrect = selectedIndex === current.correctIndex;
  if (isCorrect) {
    AppState.quiz.score++;
    window.studyAudio?.playQuizCorrect();
  } else {
    window.studyAudio?.playQuizWrong();
  }

  buttons.forEach((btn, idx) => {
    if (idx === current.correctIndex) {
      btn.className = 'quiz-option-btn w-full p-4 rounded-xl bg-emerald-950/40 border-2 border-emerald-500 text-left text-xs font-bold text-emerald-300 flex items-center justify-between';
      btn.querySelector('.quiz-indicator').textContent = '✓';
    } else if (idx === selectedIndex) {
      btn.className = 'quiz-option-btn w-full p-4 rounded-xl bg-rose-950/40 border-2 border-rose-500 text-left text-xs font-bold text-rose-300 flex items-center justify-between';
      btn.querySelector('.quiz-indicator').textContent = '✕';
    }
  });

  const feedbackBox = document.getElementById('quiz-feedback-box');
  const feedbackHeader = document.getElementById('quiz-feedback-header');
  const explanationText = document.getElementById('quiz-explanation-text');

  if (feedbackBox) {
    feedbackBox.classList.remove('hidden');
    if (isCorrect) {
      feedbackHeader.innerHTML = '<span class="text-emerald-400">✓ চমৎকার! সঠিক উত্তর</span>';
    } else {
      feedbackHeader.innerHTML = '<span class="text-rose-400">✕ ভুল উত্তর! সঠিক উত্তর ছিল অপশন ' + String.fromCharCode(65 + current.correctIndex) + '</span>';
    }
    explanationText.textContent = current.explanation ? `ব্যাখ্যা: ${current.explanation}` : 'কোনো অতিরিক্ত ব্যাখ্যা সংরক্ষিত নেই।';
  }

  const nextBtn = document.getElementById('quiz-next-btn');
  if (nextBtn) {
    nextBtn.disabled = false;
    nextBtn.classList.remove('opacity-50');
  }
};

window.nextQuizQuestion = function() {
  AppState.quiz.currentIndex++;
  if (AppState.quiz.currentIndex < AppState.quiz.activeQuestions.length) {
    renderCurrentQuizQuestion();
    startQuizTimer(45);
  } else {
    finishModelTest();
  }
};

function finishModelTest() {
  clearInterval(quizTimerInterval);
  AppState.quiz.inProgress = false;
  document.getElementById('quiz-arena')?.classList.add('hidden');

  const total = AppState.quiz.activeQuestions.length;
  const score = AppState.quiz.score;
  const pct = total === 0 ? 0 : Math.round((score / total) * 100);

  const card = document.getElementById('quiz-results-card');
  const scoreEl = document.getElementById('quiz-score-display');
  const xpEl = document.getElementById('quiz-xp-awarded-text');

  const earnedXP = score * 10;
  if (earnedXP > 0) {
    window.studyStorage.addXP(earnedXP, 'মডেল টেস্ট সমাপ্ত');
    window.studyAudio?.playBadgeSound();
  }

  if (scoreEl) scoreEl.textContent = `${score} / ${total} (${pct}%)`;
  if (xpEl) xpEl.textContent = `✨ অভিনন্দন! আপনি +${earnedXP} XP অর্জন করেছেন`;
  if (card) card.classList.remove('hidden');

  renderGamification();
  updateGamificationHeader();
}

window.quitModelTest = function() {
  clearInterval(quizTimerInterval);
  AppState.quiz.inProgress = false;
  document.getElementById('quiz-arena')?.classList.add('hidden');
  showToast('মডেল টেস্ট বাতিল করা হয়েছে।', 'info');
};

window.closeQuizResult = function() {
  document.getElementById('quiz-results-card')?.classList.add('hidden');
};

window.handleCreateQuiz = function(e) {
  e.preventDefault();
  const subject = document.getElementById('quiz-input-subject')?.value.trim();
  const question = document.getElementById('quiz-input-question')?.value.trim();
  const opt0 = document.getElementById('quiz-input-opt0')?.value.trim();
  const opt1 = document.getElementById('quiz-input-opt1')?.value.trim();
  const opt2 = document.getElementById('quiz-input-opt2')?.value.trim();
  const opt3 = document.getElementById('quiz-input-opt3')?.value.trim();
  const correctIndex = parseInt(document.getElementById('quiz-input-correct')?.value || '0', 10);
  const explanation = document.getElementById('quiz-input-explanation')?.value.trim();

  if (!question || !opt0 || !opt1 || !opt2 || !opt3) return;

  window.studyStorage.addQuizQuestion({
    subject,
    question,
    options: [opt0, opt1, opt2, opt3],
    correctIndex,
    explanation
  });

  document.getElementById('new-quiz-form')?.reset();
  closeModal('quiz-modal');
  renderQuizView();
  showToast('নতুন MCQ প্রশ্ন প্রশ্নব্যাংকে সংরক্ষিত হয়েছে!', 'success');
};

window.deleteQuizItem = function(id) {
  window.studyStorage.deleteQuizQuestion(id);
  renderQuizView();
  showToast('প্রশ্ন মুছে ফেলা হয়েছে।', 'info');
};

/* ===================================================================
   10. FORMULA BANK MODULE
   =================================================================== */

function initFormulaBank() {
  renderFormulas();
}

window.filterFormulaSubject = function(subject) {
  AppState.formulaFilter = subject;
  const buttons = document.querySelectorAll('.formula-filter-btn');
  buttons.forEach(b => {
    const isTarget = b.getAttribute('data-subject') === subject;
    b.className = isTarget
      ? 'formula-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-brand-600 text-white'
      : 'formula-filter-btn px-3 py-1.5 rounded-lg text-xs font-semibold bg-dark-card text-slate-400 hover:text-white border border-white/[0.06]';
  });
  renderFormulas();
};

window.renderFormulas = function() {
  const container = document.getElementById('formulas-grid');
  if (!container) return;

  const searchInput = document.getElementById('formula-search-input');
  const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
  const filter = AppState.formulaFilter || 'all';

  let formulas = window.studyStorage.getFormulas();

  if (filter !== 'all') {
    formulas = formulas.filter(f => f.subject === filter);
  }

  if (query) {
    formulas = formulas.filter(f =>
      f.title.toLowerCase().includes(query) ||
      f.formula.toLowerCase().includes(query) ||
      (f.category && f.category.toLowerCase().includes(query)) ||
      (f.note && f.note.toLowerCase().includes(query))
    );
  }

  if (formulas.length === 0) {
    container.innerHTML = `
      <div class="col-span-full p-8 rounded-2xl bg-dark-surface/40 border border-white/[0.06] text-center text-slate-400 text-xs font-bengali">
        কোনো সূত্র পাওয়া যায়নি। উপরে <strong>+ নতুন সূত্র যোগ করুন</strong> বাটনে ক্লিক করে সূত্র সংরক্ষণ করুন।
      </div>
    `;
    return;
  }

  container.innerHTML = formulas.map(f => `
    <div class="p-5 rounded-2xl bg-dark-card border border-white/[0.06] hover:border-rose-500/40 transition flex flex-col justify-between group space-y-3">
      <div>
        <div class="flex items-center justify-between mb-2">
          <span class="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20">${escapeHTML(f.subject)}</span>
          <span class="text-[11px] text-slate-400 font-bengali">${escapeHTML(f.category || '')}</span>
        </div>
        <h4 class="text-sm font-bold text-white font-bengali mb-2">${escapeHTML(f.title)}</h4>
        <div class="p-3 rounded-xl bg-dark-surface/60 border border-white/[0.06] text-xs font-mono text-rose-300 whitespace-pre-wrap select-all leading-relaxed">${escapeHTML(f.formula)}</div>
        ${f.note ? `<p class="text-[11px] text-slate-400 font-bengali mt-2">📌 ${escapeHTML(f.note)}</p>` : ''}
      </div>

      <div class="pt-2 border-t border-white/[0.06] flex items-center justify-between">
        <button onclick="copyFormula('${encodeURIComponent(f.formula)}')" class="text-xs text-brand-400 hover:text-brand-300 font-semibold flex items-center gap-1 transition">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>
          <span>কপি করুন</span>
        </button>
        <button onclick="deleteFormulaItem('${f.id}')" class="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-1 rounded transition" title="মুছে ফেলুন">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
        </button>
      </div>
    </div>
  `).join('');
};

window.copyFormula = function(encodedText) {
  const text = decodeURIComponent(encodedText);
  navigator.clipboard.writeText(text).then(() => {
    showToast('সূত্রটি ক্লিপবোর্ডে কপি করা হয়েছে!', 'success');
  }).catch(() => {
    showToast('কপি করতে সমস্যা হয়েছে', 'error');
  });
};

window.handleCreateFormula = function(e) {
  e.preventDefault();
  const subject = document.getElementById('formula-input-subject')?.value;
  const category = document.getElementById('formula-input-category')?.value.trim();
  const title = document.getElementById('formula-input-title')?.value.trim();
  const formula = document.getElementById('formula-input-code')?.value.trim();
  const note = document.getElementById('formula-input-note')?.value.trim();

  if (!subject || !title || !formula) return;

  window.studyStorage.addFormula({ subject, category, title, formula, note });
  document.getElementById('new-formula-form')?.reset();
  closeModal('formula-modal');
  renderFormulas();
  showToast('নতুন সূত্র সফলভাবে সংরক্ষণ করা হয়েছে!', 'success');
};

window.deleteFormulaItem = function(id) {
  window.studyStorage.deleteFormula(id);
  renderFormulas();
  showToast('সূত্র মুছে ফেলা হয়েছে।', 'info');
};

/* ===================================================================
   11. STUDENT GAMIFICATION MODULE
   =================================================================== */

function initGamification() {
  renderGamification();
  updateGamificationHeader();
}

function updateGamificationHeader() {
  const profile = window.studyStorage.getGamificationProfile();
  const badgeEl = document.getElementById('header-gamification-pill');
  if (badgeEl) {
    badgeEl.textContent = `Lv.${profile.level} (${profile.totalXP} XP)`;
  }
  const lvlEl = document.getElementById('header-level-badge');
  if (lvlEl) lvlEl.textContent = `Level ${profile.level}`;
  const xpEl = document.getElementById('header-xp-badge');
  if (xpEl) xpEl.textContent = `${profile.totalXP} XP`;
}

function renderGamification() {
  const profile = window.studyStorage.getGamificationProfile();

  const titleEl = document.getElementById('game-level-title');
  const tagEl = document.getElementById('game-level-tag');
  const ratioEl = document.getElementById('game-xp-ratio');
  const barEl = document.getElementById('game-xp-bar');
  const unlockedCountEl = document.getElementById('badges-unlocked-count');
  const badgesGrid = document.getElementById('gamification-badges-grid');

  if (titleEl) titleEl.textContent = `${profile.titleBengali} (${profile.titleEnglish})`;
  if (tagEl) tagEl.textContent = `LEVEL ${profile.level}`;
  if (ratioEl) ratioEl.textContent = `${profile.currentLevelXP} / ${profile.nextLevelThreshold} XP`;

  const pct = Math.min(100, Math.round((profile.currentLevelXP / profile.nextLevelThreshold) * 100));
  if (barEl) barEl.style.width = `${pct}%`;

  const unlocked = profile.badges.filter(b => b.unlocked).length;
  if (unlockedCountEl) unlockedCountEl.textContent = unlocked;

  if (badgesGrid) {
    badgesGrid.innerHTML = profile.badges.map(b => `
      <div class="p-4 rounded-xl border transition flex items-center gap-3.5 ${b.unlocked ? 'bg-dark-card border-brand-500/40 shadow-lg shadow-brand-500/5' : 'bg-dark-surface/50 border-white/[0.06] opacity-50 grayscale'}">
        <div class="w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${b.unlocked ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30' : 'bg-dark-card border border-white/[0.06] text-slate-500'} shrink-0">
          ${b.icon}
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h4 class="text-xs font-bold ${b.unlocked ? 'text-white' : 'text-slate-400'} font-bengali">${escapeHTML(b.name)}</h4>
            ${b.unlocked ? '<span class="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">✓ আনলকড</span>' : '<span class="text-[9px] text-slate-500">লক করা</span>'}
          </div>
          <p class="text-[11px] text-slate-400 font-bengali mt-0.5 leading-snug">${escapeHTML(b.desc)}</p>
        </div>
      </div>
    `).join('');
  }
}

/* ===================================================================
   12. HEALTH, WATER & 20-20-20 EYE REST MODULE
   =================================================================== */

function initHealthAndEyeRest() {
  updateHealthUI();

  // Show 20-20-20 eye rest prompt every 20 minutes (1200000 ms)
  setInterval(() => {
    const banner = document.getElementById('eye-rest-banner');
    if (banner && AppState.timer.isRunning) {
      banner.classList.remove('hidden');
      window.studyAudio?.playWaterSound();
    }
  }, 20 * 60 * 1000);
}

function updateHealthUI() {
  const count = window.studyStorage.getWaterCount();
  const headerCount = document.getElementById('header-water-count');
  const headerBtn = document.getElementById('header-water-btn');
  const floatingStat = document.getElementById('floating-water-stat');
  const floatingBtn = document.getElementById('floating-water-btn');

  const text = `${count}/৮`;
  if (headerCount) {
    headerCount.textContent = text;
  } else if (headerBtn) {
    headerBtn.textContent = `💧 ${text}`;
  }
  if (floatingStat) floatingStat.textContent = text;
  if (floatingBtn) floatingBtn.textContent = `💧 ${text}`;
}

window.handleQuickWaterDrink = function() {
  const count = window.studyStorage.logWaterDrink();
  updateHealthUI();
  window.studyAudio?.playWaterSound();
  showToast(`১ গ্লাস পানি পান সম্পন্ন! (আজকে ${count}/৮ গ্লাস)`, 'info');
  window.studyStorage.addXP(10, 'স্বাস্থ্য সুরক্ষা');
  renderGamification();
  updateGamificationHeader();
};

window.dismissEyeRest = function() {
  const banner = document.getElementById('eye-rest-banner');
  if (banner) banner.classList.add('hidden');
};

/* ===================================================================
   13. AI STUDY BUDDY MODULE
   =================================================================== */

function initAIStudyBuddy() {
  const aiBtn = document.getElementById('header-ai-btn');
  if (aiBtn) {
    aiBtn.addEventListener('click', () => openModal('ai-modal'));
  }
}

window.sendAIChatMessage = async function() {
  const input = document.getElementById('ai-chat-input');
  if (!input) return;
  const prompt = input.value.trim();
  if (!prompt) return;

  input.value = '';
  appendAIChatBubble('user', prompt);

  const loadingId = 'ai-loading-' + Date.now();
  appendAIChatLoadingBubble(loadingId);

  try {
    const reply = await getAIResponse(prompt);
    removeAIChatLoadingBubble(loadingId);
    appendAIChatBubble('ai', reply);
  } catch (err) {
    removeAIChatLoadingBubble(loadingId);
    appendAIChatBubble('ai', `দুঃখিত, সংযোগে সমস্যা হয়েছে: ${err.message}। তবে অফলাইন স্টাডি ট্রিপ হিসেবে মনে রাখবেন: সবসময় কঠিন বিষয়গুলোকে ছোট ছোট অংশে ভাগ করে পোমোডোরো টেকনিকে পড়লে সহজে মনে থাকে!`);
  }
};

window.sendQuickAIPrompt = function(text) {
  const input = document.getElementById('ai-chat-input');
  if (input) {
    input.value = text;
    window.sendAIChatMessage();
  }
};

function appendAIChatBubble(sender, text) {
  const container = document.getElementById('ai-chat-messages');
  if (!container) return;

  const isUser = sender === 'user';
  const div = document.createElement('div');
  div.className = `flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`;
  div.innerHTML = `
    <div class="w-7 h-7 rounded-lg ${isUser ? 'bg-brand-600 text-white' : 'bg-purple-600/30 text-purple-300'} flex items-center justify-center shrink-0">
      ${isUser ? '👤' : '🤖'}
    </div>
    <div class="${isUser ? 'bg-brand-600 text-white rounded-tr-none' : 'bg-dark-card text-slate-200 rounded-tl-none'} p-3.5 rounded-2xl border border-white/[0.06] leading-relaxed max-w-[85%] whitespace-pre-wrap">
      ${escapeHTML(text)}
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function appendAIChatLoadingBubble(id) {
  const container = document.getElementById('ai-chat-messages');
  if (!container) return;

  const div = document.createElement('div');
  div.id = id;
  div.className = 'flex items-start gap-2.5';
  div.innerHTML = `
    <div class="w-7 h-7 rounded-lg bg-purple-600/30 text-purple-300 flex items-center justify-center shrink-0 animate-pulse">🤖</div>
    <div class="bg-dark-card p-3.5 rounded-2xl rounded-tl-none border border-white/[0.06] text-slate-400 text-xs italic flex items-center gap-2">
      <span class="w-2 h-2 rounded-full bg-brand-400 animate-ping"></span>
      AI উত্তর তৈরি করছে...
    </div>
  `;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function removeAIChatLoadingBubble(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

async function getAIResponse(prompt) {
  const aiSettings = window.studyStorage.getAISettings();
  const apiKey = aiSettings?.geminiApiKey;

  if (apiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: `You are an expert friendly academic study coach and tutor for Bangladeshi students (HSC/SSC/Admission). Answer in clear, encouraging, structured Bengali:\n\n${prompt}`
          }]
        }]
      })
    });
    if (!response.ok) {
      throw new Error(`Gemini API Error: ${response.status}`);
    }
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || 'কোনো উত্তর পাওয়া যায়নি।';
  }

  // Smart Offline Knowledge Base & Tutor fallback
  await new Promise(r => setTimeout(r, 600));
  const pLower = prompt.toLowerCase();

  if (pLower.includes('ক্যালকুলাস') || pLower.includes('অন্তরীকরণ') || pLower.includes('যোগজীকরণ')) {
    return `📐 **ক্যালকুলাসের মৌলিক ধারণা:**\n\n1. **অন্তরীকরণ (Differentiation / dy/dx):** কোনো চলকের পরিবর্তনের সাথে অন্য একটি রাশির পরিবর্তনের তাৎক্ষণিক হার বের করা। যেমন: সময়ের সাপেক্ষে সরণের পরিবর্তনের হার হলো বেগ (v = ds/dt)।\n\n2. **যোগজীকরণ (Integration / ∫):** ক্ষুদ্র ক্ষুদ্র অংশকে একত্রিত করে সম্পূর্ণ ক্ষেত্রফল বা মান বের করা। যেমন: একটি অসম ক্ষেত্রফলের মোট ক্ষেত্রফল পরিমাপ করা।\n\n*সংক্ষেপে: অন্তরীকরণ কোনো জিনিসকে ভেঙে টুকরো করে, আর যোগজীকরণ টুকরোগুলোকে জোড়া লাগিয়ে পূর্ণাঙ্গ করে!*`;
  }

  if (pLower.includes('নিউটন') || pLower.includes('গতিসূত্র')) {
    return `⚡ **নিউটনের ৩টি গতিসূত্র ও বাস্তব উদাহরণ:**\n\n১. **প্রথম সূত্র (জড়তা):** বাইরে থেকে বল প্রয়োগ না করলে স্থির বস্তু চিরকাল স্থির থাকবে এবং গতিশীল বস্তু সুষম দ্রুতিতে সোজা পথে চলতে থাকবে। (যেমন: বাস ব্রেক করলে যাত্রীরা সামনে ঝুঁকে পড়ে - গতি জড়তা)।\n\n২. **দ্বিতীয় সূত্র (F = ma):** ভরবেগের পরিবর্তনের হার তার ওপর প্রযুক্ত বলের সমানুপাতিক। বল বেশি দিলে ত্বরণ বেশি হবে।\n\n৩. **তৃতীয় সূত্র (ক্রিয়া-প্রতিক্রিয়া):** প্রত্যেক ক্রিয়ারই একটি সমান ও বিপরীত প্রতিক্রিয়া আছে। (যেমন: বন্দুক দিয়ে গুলি ছুড়লে বন্দুক পেছনের দিকে ধাক্কা দেয়)।`;
  }

  if (pLower.includes('রুটিন') || pLower.includes('টাইম টেবিল') || pLower.includes('রিভিশন')) {
    return `🕒 **আজ রাতের ৩ ঘণ্টার সেরা রিভিশন কৌশল:**\n\n• **প্রথম ৪৫ মিনিট (হাই-ইল্ড টপিক):** বিগত বছরগুলোতে আসা সবচেয়ে বেশি গুরুত্বপূর্ণ সূত্র ও থিওরি রিভিশন দিন।\n• **১০ মিনিট বিরতি:** ১ গ্লাস পানি পান করুন এবং চোখ বন্ধ করে গভীর শ্বাস নিন।\n• **দ্বিতীয় ৫০ মিনিট (সমস্যা সমাধান ও গাণিতিক উদাহরণ):** অন্তত ৩-৫টি টেস্ট পেপারের সৃজনশীল বা প্রবলেম নিজে সমাধান করুন।\n• **১০ মিনিট বিরতি:** হেঁটে আসুন, কোনো সোশ্যাল মিডিয়া বা ফোন খুলবেন না।\n• **শেষ ৪৫ মিনিট (ফ্ল্যাশ কার্ড ও কুইজ):** ফর্মুলা ব্যাংক ও সূত্রগুলো না দেখে মনে করার চেষ্টা করুন (Active Recall)।\n• **রাত ১১:৩০:** স্টাডিরুম প্রো-তে আপনার হিসাব জমা দিয়ে শান্ত মনে ঘুমাতে যান!`;
  }

  if (pLower.includes('ফোন') || pLower.includes('আসক্তি') || pLower.includes('ডিস্ট্রাকশন')) {
    return `📱 **পড়ার সময় ফোনের ডিস্ট্রাকশন সম্পূর্ণ দূর করার ৪টি টিপস:**\n\n১. **ফোন অন্য ঘরে রাখুন:** ফোন পড়ার টেবিলে চোখের সামনে থাকলে মস্তিষ্ক বারবার নোটিফিকেশন চেক করতে প্রলুব্ধ হয়। ফোন ড্রয়ারে বা অন্য রুমে রাখুন।\n২. **পোমোডোরো টাইমার চালু রাখুন:** ২৫ মিনিট ফোকাসড থাকার সময় কোনো অবস্থাতেই অন্য ট্যাবে যাবেন না।\n৩. **গ্রে-স্কেল মোড অন করুন:** ফোনের ডিসপ্লে সাদা-কালো (Monochrome) করে রাখলে সোশ্যাল মিডিয়ার রঙিন আকর্ষণ ৮০% কমে যায়।\n৪. **রাত ১১টার হিসাবের ভয়:** মনে রাখবেন, দিনে ২ ঘণ্টার বেশি ফোন চালালে স্টাডিরুম প্রো-তে লাল সতর্কবার্তা দেখা যাবে!`;
  }

  return `✨ **আপনার প্রশ্নের উত্তর ও স্টাডি পরামর্শ:**\n\nপড়াশোনায় সর্বোচ্চ দক্ষতা অর্জনের জন্য "Active Recall" এবং "Spaced Repetition" পদ্ধতি অনুসরণ করুন।\n\n💡 *পরামর্শ:* আপনার কাছে নির্দিষ্ট কোনো সূত্র, ম্যাথ বা অধ্যায় বুঝতে অসুবিধা হলে সেটির নাম লিখে জিজ্ঞাসা করুন (উদা: 'কুলম্বের সূত্র', 'জারণ বিজারণ', 'ত্রিকোণমিতি')। এছাড়াও আপনার নিজস্ব Gemini API Key থাকলে Firebase কনফিগে যুক্ত করে আনলিমিটেড লাইভ চ্যাট করতে পারেন!`;
}

/**
 * StudyRoom Pro - Firebase v10 Modular Cloud Integration
 * Supports Firebase Authentication (Google, Email/Password, Anonymous) & Cloud Firestore Realtime Sync.
 * Implements strict Multi-User Data Isolation: Each student gets their own private, fresh cloud database.
 */

// Import Firebase SDK via CDN (ES Module)
import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signInAnonymously, 
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut, 
  onAuthStateChanged 
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { 
  getFirestore, 
  doc, 
  getDoc, 
  setDoc, 
  enableIndexedDbPersistence 
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { 
  getAnalytics, 
  isSupported 
} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-analytics.js';

// Default / Sample Firebase Configuration
// Pre-configured with the user's stdy-7b380 project
export const DEFAULT_FIREBASE_CONFIG = {
  apiKey: "AIzaSyDllIUeA_mkoMPtVQSO7WKBIm78dE8Ipks",
  authDomain: "stdy-7b380.firebaseapp.com",
  projectId: "stdy-7b380",
  storageBucket: "stdy-7b380.firebasestorage.app",
  messagingSenderId: "454667136017",
  appId: "1:454667136017:web:fd0476d390be9b0a1e55b0",
  measurementId: "G-0VQ4T1VKCN"
};

class FirebaseSyncManager {
  constructor() {
    this.app = null;
    this.auth = null;
    this.db = null;
    this.currentUser = null;
    this.isConfigured = false;
    this.syncTimeout = null;

    this.init();
  }

  // Load config from LocalStorage or code constant
  getConfig() {
    try {
      const stored = localStorage.getItem('studyroom_fb_config_v1');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.apiKey && parsed.projectId && parsed.projectId !== 'sample-project-id') {
          return parsed;
        }
      }
    } catch (e) {}

    if (DEFAULT_FIREBASE_CONFIG.apiKey && DEFAULT_FIREBASE_CONFIG.projectId) {
      return DEFAULT_FIREBASE_CONFIG;
    }
    return null;
  }

  // Save new config and initialize
  saveConfig(configObj) {
    localStorage.setItem('studyroom_fb_config_v1', JSON.stringify(configObj));
    this.init();
  }

  init() {
    const config = this.getConfig();
    if (!config || !config.apiKey) {
      this.isConfigured = false;
      this.updateUIStatus('offline');
      return;
    }

    try {
      if (!getApps().length) {
        this.app = initializeApp(config);
      } else {
        this.app = getApps()[0];
      }

      this.auth = getAuth(this.app);
      this.db = getFirestore(this.app);
      this.isConfigured = true;

      // Enable offline persistence in Firestore
      try {
        enableIndexedDbPersistence(this.db).catch(() => {});
      } catch (e) {}

      // Listen for auth state changes
      onAuthStateChanged(this.auth, (user) => {
        this.currentUser = user;
        this.handleAuthChange(user);
      });

      // Initialize Analytics if supported
      if (config.measurementId) {
        isSupported().then(yes => {
          if (yes) {
            this.analytics = getAnalytics(this.app);
            console.log('Firebase Analytics initialized successfully.');
          }
        }).catch(() => {});
      }

      this.updateUIStatus('ready');
      console.log('Firebase initialized successfully.');
    } catch (err) {
      console.warn('Firebase init error:', err);
      this.isConfigured = false;
      this.updateUIStatus('offline');
    }
  }

  // Handle Authentication Status in UI across desktop and mobile
  handleAuthChange(user) {
    const loggedOutEls = document.querySelectorAll('.auth-logged-out-state');
    const loggedInEls = document.querySelectorAll('.auth-logged-in-state');
    const userNameEls = document.querySelectorAll('.auth-user-name');
    const userEmailEls = document.querySelectorAll('.auth-user-email');
    const userAvatarEls = document.querySelectorAll('.auth-user-avatar');
    const syncStatusText = document.getElementById('sync-status-text');
    const dashCloudStatus = document.getElementById('dash-cloud-status');

    if (user) {
      loggedOutEls.forEach(el => el.classList.add('hidden'));
      loggedInEls.forEach(el => el.classList.remove('hidden'));

      const name = user.displayName || (user.email ? user.email.split('@')[0] : (user.isAnonymous ? 'গেস্ট শিক্ষার্থী' : 'শিক্ষার্থী'));
      const email = user.email || (user.isAnonymous ? 'গেস্ট মোড (অস্থায়ী)' : '');

      userNameEls.forEach(el => { el.textContent = name; });
      userEmailEls.forEach(el => { el.textContent = email; });
      
      userAvatarEls.forEach(el => {
        if (user.photoURL) {
          el.innerHTML = `<img src="${user.photoURL}" class="w-full h-full rounded-full object-cover">`;
        } else {
          el.textContent = name.charAt(0).toUpperCase();
        }
      });

      if (syncStatusText) syncStatusText.textContent = 'Cloud সিঙ্কড';
      if (dashCloudStatus) dashCloudStatus.textContent = 'ক্লাউডে কানেক্টেড ✅';

      // Pull isolated cloud data for this authenticated user
      this.pullCloudData();
    } else {
      loggedOutEls.forEach(el => el.classList.remove('hidden'));
      loggedInEls.forEach(el => el.classList.add('hidden'));

      if (syncStatusText) syncStatusText.textContent = this.isConfigured ? 'লগইন করুন' : 'Cloud Sync';
      if (dashCloudStatus) dashCloudStatus.textContent = this.isConfigured ? 'লগইন প্রয়োজন' : 'অফলাইন মোড';
    }
  }

  // Update UI cloud icon badge
  updateUIStatus(status) {
    const syncStatusText = document.getElementById('sync-status-text');
    const dashCloudStatus = document.getElementById('dash-cloud-status');

    if (status === 'offline') {
      if (syncStatusText) syncStatusText.textContent = 'Cloud Sync';
      if (dashCloudStatus) dashCloudStatus.textContent = 'অফলাইন মোড (লোকাল)';
    } else if (status === 'ready' && !this.currentUser) {
      if (syncStatusText) syncStatusText.textContent = 'Firebase রেডি';
      if (dashCloudStatus) dashCloudStatus.textContent = 'লগইন করুন';
    }
  }

  // Sign up with Email & Password
  async registerEmail(email, password) {
    if (!this.auth) {
      window.showToast('দয়া করে প্রথমে Firebase কনফিগ সেভ করুন!', 'warning');
      return;
    }
    if (!email || !password || password.length < 6) {
      window.showToast('কমপক্ষে ৬ অক্ষরের সঠিক পাসওয়ার্ড ও ইমেইল দিন!', 'warning');
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(this.auth, email, password);
      window.showToast('অভিনন্দন! আপনার নতুন স্টাডি রুম অ্যাকাউন্ট তৈরি হয়েছে।', 'success');
      window.closeModal('firebase-modal');
      return userCredential.user;
    } catch (e) {
      console.error('Registration failed:', e);
      let msg = 'নিবন্ধন ব্যর্থ হয়েছে: ' + (e.message || 'ত্রুটি');
      if (e.code === 'auth/email-already-in-use') msg = 'এই ইমেইল দিয়ে ইতিমধ্যে একটি অ্যাকাউন্ট রয়েছে! লগইন করুন।';
      if (e.code === 'auth/invalid-email') msg = 'ইমেইল এড্রেসটি সঠিক নয়!';
      window.showToast(msg, 'error');
    }
  }

  // Sign in with Email & Password
  async loginEmail(email, password) {
    if (!this.auth) {
      window.showToast('দয়া করে প্রথমে Firebase কনফিগ সেভ করুন!', 'warning');
      return;
    }
    if (!email || !password) {
      window.showToast('ইমেইল ও পাসওয়ার্ড দিন!', 'warning');
      return;
    }
    try {
      const userCredential = await signInWithEmailAndPassword(this.auth, email, password);
      window.showToast('সফলভাবে লগইন হয়েছে! ক্লাউড ডেটা লোড হচ্ছে...', 'success');
      window.closeModal('firebase-modal');
      return userCredential.user;
    } catch (e) {
      console.error('Email Login failed:', e);
      let msg = 'লগইন ব্যর্থ হয়েছে: ' + (e.message || 'ভুল তথ্য');
      if (e.code === 'auth/user-not-found' || e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential') {
        msg = 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়!';
      }
      window.showToast(msg, 'error');
    }
  }

  // Sign in with Google
  async loginGoogle() {
    if (!this.auth) {
      window.showToast('দয়া করে প্রথমে Firebase কনফিগ সেভ করুন!', 'warning');
      return;
    }
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(this.auth, provider);
      window.showToast('Google দিয়ে সফলভাবে লগইন হয়েছে!', 'success');
      window.closeModal('firebase-modal');
    } catch (e) {
      console.error('Google Sign-in failed:', e);
      window.showToast('Google লগইন ব্যর্থ হয়েছে: ' + (e.message || 'পপআপ বন্ধ করা হয়েছে'), 'error');
    }
  }

  // Sign in as Anonymous Guest
  async loginAnonymous() {
    if (!this.auth) {
      window.showToast('দয়া করে প্রথমে Firebase কনফিগ সেভ করুন!', 'warning');
      return;
    }
    try {
      await signInAnonymously(this.auth);
      window.showToast('গেস্ট ইউজার হিসেবে সংযুক্ত!', 'success');
      window.closeModal('firebase-modal');
    } catch (e) {
      console.error('Anonymous Sign-in failed:', e);
      window.showToast('গেস্ট লগইন ত্রুটি: ' + e.message, 'error');
    }
  }

  // Logout - Resets local state so previous user's data is never exposed
  async logout() {
    if (this.auth) {
      await signOut(this.auth);
      if (window.studyStorage && typeof window.studyStorage.resetToGuestData === 'function') {
        window.studyStorage.resetToGuestData();
        if (typeof window.refreshAllViews === 'function') {
          window.refreshAllViews();
        }
      }
      window.showToast('লগআউট সম্পন্ন হয়েছে। গেস্ট মোডে ফিরে আসা হয়েছে।', 'info');
    }
  }

  // Pull isolated user data from Firestore
  async pullCloudData() {
    if (!this.db || !this.currentUser) return;
    try {
      const userDocRef = doc(this.db, 'users', this.currentUser.uid);
      const snap = await getDoc(userDocRef);

      if (snap.exists()) {
        const cloudData = snap.data();
        if (window.studyStorage) {
          window.studyStorage.applyCloudData(cloudData);
          if (typeof window.refreshAllViews === 'function') {
            window.refreshAllViews();
          }
          window.showToast('ক্লাউড থেকে আপনার সমস্ত ডেটা সিঙ্ক হয়েছে! ☁️', 'success');
        }
      } else {
        // Brand new account: create fresh isolated study room and store to Firestore
        console.log('Brand new user. Creating fresh isolated dataset for UID:', this.currentUser.uid);
        if (window.studyStorage && typeof window.studyStorage.initFreshUserData === 'function') {
          const freshData = window.studyStorage.initFreshUserData(this.currentUser);
          if (typeof window.refreshAllViews === 'function') {
            window.refreshAllViews();
          }
          await setDoc(userDocRef, freshData, { merge: true });
          window.showToast('আপনার সম্পূর্ণ নতুন স্টাডি রুম প্রস্তুত ও ক্লাউডে সিঙ্ক হয়েছে! 🚀', 'success');
        }
      }
    } catch (err) {
      console.warn('Pull cloud data error:', err);
      window.showToast('ক্লাউড সিঙ্ক সমস্যা: ' + (err.message || 'অনুমতি বা নেটওয়ার্ক ত্রুটি'), 'error');
    }
  }

  // Debounced push to Firestore (1.2s delay to preserve Firebase quota)
  onLocalDataUpdate() {
    if (!this.db || !this.currentUser) return;

    clearTimeout(this.syncTimeout);
    this.syncTimeout = setTimeout(() => {
      this.pushCloudData();
    }, 1200);
  }

  // Push local data for ALL 11 models to Firestore
  async pushCloudData() {
    if (!this.db || !this.currentUser || !window.studyStorage) return;
    try {
      const userDocRef = doc(this.db, 'users', this.currentUser.uid);
      const payload = window.studyStorage.getAllData();
      payload.userEmail = this.currentUser.email || 'anonymous';
      payload.userName = this.currentUser.displayName || 'Student';
      payload.updatedAt = Date.now();

      await setDoc(userDocRef, payload, { merge: true });
      console.log('Synced all models to Firebase Firestore at', new Date().toLocaleTimeString());
    } catch (err) {
      console.error('Push cloud data error:', err);
    }
  }
}

// Global Firebase Manager instance
window.firebaseSync = new FirebaseSyncManager();

// Global handler for saving Firebase JSON config from UI
window.saveFirebaseConfigFromUI = function() {
  const jsonText = document.getElementById('firebase-config-json')?.value.trim();
  if (!jsonText) {
    window.showToast('কনফিগ JSON খালি রাখা যাবে না!', 'error');
    return;
  }
  try {
    const config = JSON.parse(jsonText);
    if (!config.apiKey || !config.projectId) {
      window.showToast('ত্রুটি: apiKey এবং projectId অবশ্যই থাকতে হবে!', 'error');
      return;
    }
    window.firebaseSync.saveConfig(config);
    window.closeModal('firebase-modal');
    window.showToast('Firebase কনফিগারেশন সফলভাবে সেভ হয়েছে!', 'success');
  } catch (e) {
    window.showToast('অবৈধ JSON ফরম্যাট! সঠিক JSON পেস্ট করুন।', 'error');
  }
};

// Global handlers for Email Auth UI
window.registerEmailFromUI = function() {
  const email = document.getElementById('fb-auth-email')?.value.trim();
  const pass = document.getElementById('fb-auth-password')?.value.trim();
  window.firebaseSync.registerEmail(email, pass);
};

window.loginEmailFromUI = function() {
  const email = document.getElementById('fb-auth-email')?.value.trim();
  const pass = document.getElementById('fb-auth-password')?.value.trim();
  window.firebaseSync.loginEmail(email, pass);
};

// Switch auth tabs in modal
window.toggleAuthTab = function(mode) {
  const loginTab = document.getElementById('auth-tab-login');
  const regTab = document.getElementById('auth-tab-register');
  const loginBtn = document.getElementById('email-login-submit-btn');
  const regBtn = document.getElementById('email-reg-submit-btn');
  const authTitle = document.getElementById('auth-action-title');

  if (mode === 'register') {
    if (loginTab) loginTab.className = 'flex-1 py-2 text-center text-xs font-semibold text-slate-400 border-b-2 border-transparent cursor-pointer';
    if (regTab) regTab.className = 'flex-1 py-2 text-center text-xs font-semibold text-emerald-400 border-b-2 border-emerald-500 cursor-pointer';
    if (loginBtn) loginBtn.classList.add('hidden');
    if (regBtn) regBtn.classList.remove('hidden');
    if (authTitle) authTitle.textContent = 'নতুন অ্যাকাউন্ট তৈরি করুন (Register)';
  } else {
    if (loginTab) loginTab.className = 'flex-1 py-2 text-center text-xs font-semibold text-indigo-400 border-b-2 border-indigo-500 cursor-pointer';
    if (regTab) regTab.className = 'flex-1 py-2 text-center text-xs font-semibold text-slate-400 border-b-2 border-transparent cursor-pointer';
    if (loginBtn) loginBtn.classList.remove('hidden');
    if (regBtn) regBtn.classList.add('hidden');
    if (authTitle) authTitle.textContent = 'আপনার অ্যাকাউন্টে লগইন করুন';
  }
};

// Bind UI actions on load
document.addEventListener('DOMContentLoaded', () => {
  const gBtn = document.getElementById('google-login-btn');
  const aBtn = document.getElementById('anonymous-login-btn');
  const outBtns = document.querySelectorAll('.firebase-logout-btn');

  if (gBtn) gBtn.addEventListener('click', () => window.firebaseSync.loginGoogle());
  if (aBtn) aBtn.addEventListener('click', () => window.firebaseSync.loginAnonymous());
  outBtns.forEach(btn => btn.addEventListener('click', () => window.firebaseSync.logout()));

  // Populate config textarea if already stored or from default
  const storedConfig = localStorage.getItem('studyroom_fb_config_v1');
  const cfgBox = document.getElementById('firebase-config-json');
  if (cfgBox) {
    if (storedConfig) {
      cfgBox.value = storedConfig;
    } else if (DEFAULT_FIREBASE_CONFIG.apiKey) {
      cfgBox.value = JSON.stringify(DEFAULT_FIREBASE_CONFIG, null, 2);
    }
  }
});

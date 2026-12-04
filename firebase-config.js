
const firebaseConfig = {
  apiKey: "AIzaSyAe3cPTVTcjGDOhzgoJ4cCdtFzzQyzCYQc",
  authDomain: "dynamic-c0cc0.firebaseapp.com",
  projectId: "dynamic-c0cc0",
  storageBucket: "dynamic-c0cc0.firebasestorage.app",
  messagingSenderId: "191313311342",
  appId: "1:191313311342:web:57600fa85067c158cc987f",
  measurementId: "G-YEL67X06GS"
};

/**
 * Checks if Firebase has been configured with real API credentials instead of default placeholders.
 * @returns {boolean}
 */
function isFirebaseConfigured() {
    return firebaseConfig.apiKey !== "YOUR_FIREBASE_API_KEY" && 
           firebaseConfig.apiKey !== "" && 
           !firebaseConfig.apiKey.includes("YOUR_");
}

/**
 * Global Vertex Firebase Helper Module
 */
window.VertexFirebase = {
    config: firebaseConfig,
    isConfigured: isFirebaseConfigured,
    app: null,
    auth: null,
    db: null,

    /**
     * Initializes Firebase App, Auth, and Firestore if SDK is present and keys are filled.
     */
    init: function () {
        if (!isFirebaseConfigured()) {
            console.warn("Vertex Firebase: Credentials not configured yet. Using LocalStorage mode. Fill in firebase-config.js to enable live Firebase integration.");
            return false;
        }

        if (typeof firebase !== 'undefined') {
            try {
                if (!firebase.apps.length) {
                    this.app = firebase.initializeApp(firebaseConfig);
                } else {
                    this.app = firebase.app();
                }
                
                if (firebase.auth) {
                    this.auth = firebase.auth();
                }
                if (firebase.firestore) {
                    this.db = firebase.firestore();
                }
                console.log("Vertex Firebase: Successfully initialized Firebase App!");
                return true;
            } catch (err) {
                console.error("Vertex Firebase: Initialization failed", err);
                return false;
            }
        } else {
            console.warn("Vertex Firebase: Firebase SDK script tags not found. Add Firebase CDN scripts to enable live Firebase.");
            return false;
        }
    },

    /**
     * Sign in user with Firebase Auth
     */
    signIn: async function (email, password) {
        if (!this.auth) {
            throw new Error("Firebase Auth is not initialized. Please configure firebase-config.js.");
        }
        return await this.auth.signInWithEmailAndPassword(email, password);
    },

    /**
     * Register user with Firebase Auth
     */
    signUp: async function (email, password, displayName) {
        if (!this.auth) {
            throw new Error("Firebase Auth is not initialized. Please configure firebase-config.js.");
        }
        const userCredential = await this.auth.createUserWithEmailAndPassword(email, password);
        if (displayName && userCredential.user) {
            await userCredential.user.updateProfile({ displayName: displayName });
        }
        return userCredential;
    },

    /**
     * Sign out current user
     */
    signOut: async function () {
        if (!this.auth) return;
        return await this.auth.signOut();
    },

    /**
     * Listen to Auth state changes
     */
    onAuthStateChanged: function (callback) {
        if (this.auth) {
            return this.auth.onAuthStateChanged(callback);
        }
    }
};

// Expose firebaseConfig globally for scripts
window.firebaseConfig = firebaseConfig;

// Attempt auto-initialization when DOM loads
document.addEventListener('DOMContentLoaded', () => {
    window.VertexFirebase.init();
});

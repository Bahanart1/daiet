import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth, onAuthStateChanged, signInWithCustomToken } from "firebase/auth";
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
let analytics: ReturnType<typeof getAnalytics> | undefined;
if (typeof window !== "undefined") {
  isSupported().then((supported) => {
    if (supported) {
      analytics = getAnalytics(app);
    }
  });
}
const db = getFirestore(app);
const auth = getAuth(app);

export const refreshToken = async () => {
  const user = auth.currentUser;
  if (!user) return null;

  try {
    const idToken = await user.getIdToken();
    const response = await fetch('/api/auth/refresh-token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ idToken }),
    });

    if (!response.ok) throw new Error('Failed to refresh token');

    const { customToken } = await response.json();
    
    // Sign in with the custom token to refresh the session
    await signInWithCustomToken(auth, customToken);
    
    // Get the new ID token after signing in
    const newIdToken = await user.getIdToken();
    return newIdToken;
  } catch (error) {
    console.error('Error refreshing token:', error);
    return null;
  }
};

// Store the interval ID to avoid multiple intervals
let tokenRefreshInterval: NodeJS.Timeout | null = null;

// Set up token refresh listener
onAuthStateChanged(auth, (user) => {
  if (user) {
    // Clear any existing interval
    if (tokenRefreshInterval) {
      clearInterval(tokenRefreshInterval);
    }
    
    // Check token expiration every 5 minutes
    tokenRefreshInterval = setInterval(async () => {
      const token = await user.getIdTokenResult();
      const expirationTime = new Date(token.expirationTime).getTime();
      const currentTime = Date.now();
      const timeUntilExpiration = expirationTime - currentTime;
      
      // If token expires in less than 1 hour, refresh it
      if (timeUntilExpiration < 60 * 60 * 1000) {
        await refreshToken();
      }
    }, 5 * 60 * 1000);
  } else {
    // Clear interval when user signs out
    if (tokenRefreshInterval) {
      clearInterval(tokenRefreshInterval);
      tokenRefreshInterval = null;
    }
  }
});

export { app, analytics, db, auth };
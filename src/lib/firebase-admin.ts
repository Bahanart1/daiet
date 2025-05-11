import { initializeApp, cert, getApps, App } from "firebase-admin/app";
import { getAuth, Auth } from "firebase-admin/auth";

if (!process.env.FIREBASE_PROJECT_ID) {
  throw new Error('FIREBASE_PROJECT_ID is not set');
}
if (!process.env.FIREBASE_CLIENT_EMAIL) {
  throw new Error('FIREBASE_CLIENT_EMAIL is not set');
}
if (!process.env.FIREBASE_PRIVATE_KEY) {
  throw new Error('FIREBASE_PRIVATE_KEY is not set');
}

const firebaseAdminConfig = {
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
  }),
};

let adminApp: App;
let adminAuth: Auth;

try {
  adminApp = getApps().length === 0 ? initializeApp(firebaseAdminConfig) : getApps()[0];
  adminAuth = getAuth(adminApp);
} catch (error) {
  console.error('Firebase Admin initialization error:', error);
  throw error;
}

export { adminApp, adminAuth };

export const createCustomToken = async (uid: string) => {
  const expiresIn = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  const customToken = await adminAuth.createCustomToken(uid, {
    expiresIn,
  });
  return customToken;
};
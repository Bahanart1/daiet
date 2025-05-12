import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const firebaseAdminConfig = {
  credential: cert({
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
  }),
};

export const adminApp = getApps().length === 0 ? initializeApp(firebaseAdminConfig) : getApps()[0];
export const adminAuth = getAuth(adminApp);

export const createCustomToken = async (uid: string) => {
  const expiresIn = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
  const customToken = await adminAuth.createCustomToken(uid, {
    expiresIn,
  });
  return customToken;
};
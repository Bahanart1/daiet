import { createUserWithEmailAndPassword, signInWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,updateProfile,signOut } from "firebase/auth";
import { getAuth } from "firebase/auth";
import { doc, setDoc,serverTimestamp,FieldValue } from "firebase/firestore";
import { db, auth } from "@/lib/firestore";


interface UserData {
  email: string;
  createdAt: FieldValue;
  name: string;
}
export const registerUser = async (email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const auth = getAuth();
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    const userData: UserData = {
      email: email,
      createdAt: serverTimestamp(),
      name: name,
      
    };
    await updateProfile(user, { displayName: name });
    await setDoc(doc(db, "users", user.uid), userData);
    return { success: true };
  } catch (error: unknown) {
    let errorMessage = "An error occurred during registration";
    if (error instanceof Error && 'code' in error && error.code === "auth/email-already-in-use") {
      errorMessage = "This email is already registered";
    } else if (error instanceof Error && 'code' in error && error.code === "auth/invalid-email") {
      errorMessage = "Invalid email address";
    } else if (error instanceof Error && 'code' in error && error.code === "auth/weak-password") {
      errorMessage = "Password is too weak";
    }
    return { success: false, error: errorMessage };
  }
};
export const loginUser = async (email: string, password: string): Promise<{ success: boolean; error?: string; user?: { displayName: string | null } }> => {
  try {
    const auth = getAuth();
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    return { success: true, user: { displayName: user.displayName } };
  } catch (error: unknown) {
    let errorMessage = "An error occurred during login";
    if (error instanceof Error && 'code' in error && error.code === "auth/invalid-email") {
      errorMessage = "Invalid email address";
    } else if (error instanceof Error && 'code' in error && error.code === "auth/wrong-password") {
      errorMessage = "Wrong password";
    } else if (error instanceof Error && 'code' in error && error.code === "auth/user-not-found") {
      errorMessage = "User not found";
    }
    return { success: false, error: errorMessage };
  }
};
export const loginWithGoogle = async () => {
  const provider = new GoogleAuthProvider();

  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;
    const userRef = doc(db, "users", user.uid);
    await setDoc(userRef, {
      email: user.email,
      name: user.displayName,
      photoURL: user.photoURL,
      createdAt: serverTimestamp(),
    }, { merge: true });
    return { success: true, user };
  } catch (error: unknown) {
    console.error("Google login error:", error instanceof Error ? error.message : String(error));
    return { success: false, error: error instanceof Error ? error.message : "An unknown error occurred" };
  }
};
export const logoutUser = async () => {
  const auth = getAuth();
  await signOut(auth);
};
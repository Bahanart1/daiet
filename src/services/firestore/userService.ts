import("firebase/auth");
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, updateProfile, signOut } from "firebase/auth";
import { doc, setDoc, serverTimestamp, FieldValue } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { getIdToken } from "firebase/auth";
import Cookies from "js-cookie";

interface UserData {
  email: string;
  createdAt: FieldValue;
  name: string;
}
export const registerUser = async (email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    const userData: UserData = {
      email: email,
      createdAt: serverTimestamp(),
      name: name,
    };
    await updateProfile(user, { displayName: name });
    const token = await getIdToken(user);
    Cookies.set("authToken", token, { 
      expires: 7, // 7 days
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });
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
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    const token = await getIdToken(user);
    Cookies.set("authToken", token, { 
      expires: 7, // 7 days
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });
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
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;
    const token = await getIdToken(user);

    Cookies.set("authToken", token, {
      expires: 7, // 7 days
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });

    await setDoc(doc(db, "users", user.uid), {
      email: user.email,
      name: user.displayName,
      photoURL: user.photoURL,
      createdAt: serverTimestamp()
    }, { merge: true });

    return { success: true, user: { displayName: user.displayName } };
  } catch (error) {
    let errorMessage = "Google login failed";
    if (error instanceof Error) {
      console.error("Google login error:", error.message);
      errorMessage = error.message;
    }
    return { success: false, error: errorMessage };
  }
};
export const logoutUser = async () => {
  await signOut(auth);
  Cookies.remove("authToken");
  window.location.href = "/login";
};
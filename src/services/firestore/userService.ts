import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { getAuth } from "firebase/auth";
import { doc, setDoc,serverTimestamp,FieldValue } from "firebase/firestore";
import { db } from "@/lib/firestore";

interface UserData {
  email: string;
  createdAt: FieldValue;
}
export const registerUser = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const auth = getAuth();
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    const userData: UserData = {
      email: email,
      createdAt: serverTimestamp(),
    };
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
export const loginUser = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const auth = getAuth();
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    console.log(user);
    return { success: true };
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

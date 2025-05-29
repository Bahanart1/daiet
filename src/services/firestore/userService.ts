import("firebase/auth");
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, GoogleAuthProvider, signInWithPopup, updateProfile, signOut,sendEmailVerification } from "firebase/auth";
import { doc, setDoc, serverTimestamp, FieldValue, updateDoc, getDoc, Timestamp } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { getIdToken } from "firebase/auth";
import Cookies from "js-cookie";
import dayjs from "dayjs";
export interface OnboardingData {
  gender: "male" | "female" | "other";
  height: number;
  weight: number;
  age: number;
  goal: "lose_weight" | "gain_weight" | "maintain";
  allergies?: string[];
  waterTarget: number;
  activityLevel: "low" | "moderate" | "high";
  dietPreference?: "vegetarian" | "vegan" | "omnivore";
}
interface UserData {
  email: string;
  createdAt: FieldValue;
  name: string;
  onboardingCompleted: boolean;
  onboarding?: OnboardingData;
}
export const registerUser = async (email: string, password: string, name: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    await sendEmailVerification(userCredential.user);
    const userData: UserData = {
      email: email,
      createdAt: serverTimestamp(),
      name: name,
      onboardingCompleted: false,
    };
    await updateProfile(user, { displayName: name });
    await setDoc(doc(db, "users", user.uid), userData);
    await signOut(auth);
    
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
export const saveOnboardingData = async (userId: string, data: OnboardingData) => {
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, { onboarding: data, onboardingCompleted: true });
};
export const loginUser = async (email: string, password: string): Promise<{ success: boolean; error?: string; user?: { displayName: string | null; onboardingCompleted?: boolean } }> => {
  try {
    // Password validation
    if (password.length < 8) {
      return { success: false, error: "Password must be at least 8 characters long" };
    }
    if (!/[a-zA-Z]/.test(password)) {
      return { success: false, error: "Password must contain at least one letter" };
    }

    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    if (!user.emailVerified) {
      await sendEmailVerification(user);
      return { 
        success: false, 
        error: "Please verify your email address first. A new verification email has been sent." 
      };
    }
    const token = await getIdToken(user);
    Cookies.set("authToken", token, {
      expires: 1,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });
    const userDoc = await getDoc(doc(db, "users", user.uid));
    const userData = userDoc.data() as UserData;
    return {
      success: true,
      user: {
        displayName: user.displayName,
        onboardingCompleted: userData?.onboardingCompleted
      }
    };
  } catch (error: unknown) {
    let errorMessage = "An error occurred during login";
    if (error instanceof Error && 'code' in error) {
      switch (error.code) {
        case "auth/invalid-email":
          errorMessage = "Invalid email address";
          break;
        case "auth/wrong-password":
          errorMessage = "Wrong password";
          break;
        case "auth/user-not-found":
          errorMessage = "User not found";
          break;
        case "auth/missing-password":
          errorMessage = "Password is required";
          break;
      }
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
      expires: 1,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });

    const userDoc = await getDoc(doc(db, "users", user.uid));
    const userData = userDoc.data() as UserData;

    if (!userDoc.exists()) {
      await setDoc(doc(db, "users", user.uid), {
        email: user.email,
        name: user.displayName,
        photoURL: user.photoURL,
        createdAt: serverTimestamp(),
        onboardingCompleted: false
      });
    }

    return {
      success: true,
      user: {
        displayName: user.displayName,
        onboardingCompleted: userData?.onboardingCompleted
      }
    };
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

export const updateUserProfile = async (userId: string, data: Partial<OnboardingData>): Promise<{ success: boolean; error?: string }> => {
  try {
    const userRef = doc(db, "users", userId);
    await updateDoc(userRef, { onboarding: data });
    return { success: true };
  } catch (error: unknown) {
    let errorMessage = "An error occurred while updating profile";
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    return { success: false, error: errorMessage };
  }
};

interface CalorieGoalData {
  value: number;
  lastCalculatedAt: Timestamp;
}

/**
 * Saves the user's calorie goal to Firebase
 */
export const saveCalorieGoal = async (calorieGoal: number): Promise<{ success: boolean; error?: string }> => {
  try {
    // Check if user is authenticated
    const user = auth.currentUser;
    if (!user) {
      console.error("Cannot save calorie goal: User not authenticated");
      return { success: false, error: "User not authenticated" };
    }

    const userRef = doc(db, "users", user.uid);
    const calorieData: CalorieGoalData = {
      value: calorieGoal,
      lastCalculatedAt: Timestamp.now()
    };

    await updateDoc(userRef, { calorieGoal: calorieData });
    return { success: true };
  } catch (error) {
    console.error("Error saving calorie goal:", error);
    return { success: false, error: "Failed to save calorie goal" };
  }
};

/**
 * Gets the user's calorie goal from Firebase
 * Returns the goal and whether it needs recalculation (older than 7 days)
 */
export const getCalorieGoal = async (): Promise<{ 
  calorieGoal: number; 
  needsRecalculation: boolean;
  error?: string;
}> => {
  try {
    // Check if user is authenticated
    const user = auth.currentUser;
    if (!user) {
      console.error("Cannot get calorie goal: User not authenticated");
      return { calorieGoal: 0, needsRecalculation: true, error: "User not authenticated" };
    }

    const userRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userRef);
    const userData = userDoc.data();

    if (userData && userData.calorieGoal) {
      const calorieData = userData.calorieGoal as CalorieGoalData;
      const lastCalculatedDate = dayjs(calorieData.lastCalculatedAt.toDate());
      const today = dayjs();
      const daysSinceLastCalculation = today.diff(lastCalculatedDate, 'day');
      
      // Check if it's been more than 7 days since the last calculation
      const needsRecalculation = daysSinceLastCalculation >= 7;
      
      return { 
        calorieGoal: calorieData.value, 
        needsRecalculation 
      };
    } else {
      // No calorie goal found, needs calculation
      return { calorieGoal: 0, needsRecalculation: true };
    }
  } catch (error) {
    console.error("Error getting calorie goal:", error);
    return { calorieGoal: 0, needsRecalculation: true, error: "Failed to get calorie goal" };
  }
};
import { doc, getDoc, updateDoc, onSnapshot } from "firebase/firestore";
import { db, auth } from "@/lib/firebase";
import { serverTimestamp, FieldValue, Timestamp } from "firebase/firestore";

export interface MoodData {
  mood: string;
  timestamp: Timestamp | FieldValue; // Firebase Timestamp or ServerTimestamp
  date: string;   // YYYY-MM-DD format for easier querying
  userId: string;
}

/**
 * Saves the user's mood to Firebase within the user document
 * @param mood The mood ID (e.g., "happy", "stressed")
 * @returns Promise with success status and optional error message
 */
export const saveMood = async (mood: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return { success: false, error: "User not authenticated" };
    }

    const today = new Date();
    const dateString = today.toISOString().split('T')[0]; // YYYY-MM-DD format
    
    const moodData: MoodData = {
      mood,
      timestamp: serverTimestamp(),
      date: dateString,
      userId: user.uid
    };

    // Reference to the user document
    const userDocRef = doc(db, "users", user.uid);
    
    // Check if the user has a moods map, if not create it
    const userDoc = await getDoc(userDocRef);
    
    if (!userDoc.exists()) {
      return { success: false, error: "User document not found" };
    }
    
    // Update the user document with the new mood data
    // We'll use the date as the key in a moods map
    await updateDoc(userDocRef, {
      [`moods.${dateString}`]: moodData
    });
    
    return { success: true };
  } catch (error: unknown) {
    let errorMessage = "An error occurred while saving mood";
    if (error instanceof Error) {
      errorMessage = error.message;
    }
    return { success: false, error: errorMessage };
  }
};

/**
 * Gets the user's mood for today
 * @returns Promise with the mood data or null if not found
 */
export const getTodayMood = async (): Promise<MoodData | null> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      console.log("Cannot get today's mood: User not authenticated");
      return null;
    }
    const today = new Date();
    const dateString = today.toISOString().split('T')[0];
    
    const userDocRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userDocRef);
    if (userDoc.exists()) {
      const userData = userDoc.data();
      if (userData.moods && userData.moods[dateString]) {
        return userData.moods[dateString] as MoodData;
      }
    }
    
    return null;
  } catch (error) {
    console.error("Error getting today's mood:", error);
    return null;
  }
};

/**
 * Gets the user's mood history for the past week
 * @param limitCount Number of past entries to retrieve (default: 7)
 * @returns Promise with an array of mood data
 */
export const getMoodHistory = async (limitCount: number = 7): Promise<MoodData[]> => {
  try {
    const user = auth.currentUser;
    if (!user) {
      return [];
    }

    const userDocRef = doc(db, "users", user.uid);
    const userDoc = await getDoc(userDocRef);
    
    if (!userDoc.exists() || !userDoc.data().moods) {
      return [];
    }
    
    const moods = userDoc.data().moods;
    const moodHistory: MoodData[] = [];
    
    // Convert the moods object to an array and sort by date
    Object.values(moods).forEach((mood) => {
      moodHistory.push(mood as MoodData);
    });
    
    // Sort by date in descending order (newest first)
    moodHistory.sort((a, b) => {
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });
    
    // Limit the number of entries
    return moodHistory.slice(0, limitCount);
  } catch (error) {
    console.error("Error getting mood history:", error);
    return [];
  }
};

/**
 * Subscribe to real-time updates for user's mood data
 * @param callback Function to call when mood data changes
 * @param limitCount Number of past entries to retrieve (default: 7)
 * @returns Unsubscribe function to stop listening for updates
 */
export const subscribeToMoodUpdates = (callback: (moodData: MoodData[]) => void, limitCount: number = 7): (() => void) => {
  const user = auth.currentUser;
  if (!user) {
    console.error("Cannot subscribe to mood updates: User not authenticated");
    return () => {};
  }

  const userDocRef = doc(db, "users", user.uid);
  
  // Set up the real-time listener using onSnapshot
  const unsubscribe = onSnapshot(userDocRef, (docSnapshot) => {
    try {
      if (docSnapshot.exists() && docSnapshot.data().moods) {
        const moods = docSnapshot.data().moods;
        const moodHistory: MoodData[] = [];
        
        // Convert the moods object to an array
        Object.values(moods).forEach((mood) => {
          moodHistory.push(mood as MoodData);
        });
        
        // Sort by date in descending order (newest first)
        moodHistory.sort((a, b) => {
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        });
        
        // Limit the number of entries and pass to callback
        callback(moodHistory.slice(0, limitCount));
      } else {
        callback([]);
      }
    } catch (error) {
      console.error("Error processing mood updates:", error);
      callback([]);
    }
  }, (error) => {
    console.error("Error subscribing to mood updates:", error);
    callback([]);
  });
  
  return unsubscribe;
};

/**
 * Subscribe to real-time updates for today's mood
 * @param callback Function to call when today's mood data changes
 * @returns Unsubscribe function to stop listening for updates
 */
export const subscribeToTodayMood = (callback: (moodData: MoodData | null) => void): (() => void) => {
  // Set up auth state listener to handle authentication changes
  const unsubscribeAuth = auth.onAuthStateChanged((user) => {
    if (!user) {
      console.log("User not authenticated, cannot subscribe to mood updates");
      callback(null);
      return;
    }
    
    const today = new Date();
    const dateString = today.toISOString().split('T')[0];
    const userDocRef = doc(db, "users", user.uid);
    
    // Set up the real-time listener using onSnapshot
    const unsubscribeSnapshot = onSnapshot(userDocRef, (docSnapshot) => {
      try {
        if (docSnapshot.exists()) {
          const userData = docSnapshot.data();
          if (userData.moods && userData.moods[dateString]) {
            callback(userData.moods[dateString] as MoodData);
          } else {
            callback(null);
          }
        } else {
          callback(null);
        }
      } catch (error) {
        console.error("Error processing today's mood update:", error);
        callback(null);
      }
    }, (error) => {
      console.error("Error subscribing to today's mood:", error);
      callback(null);
    });
    
    // Return a function that unsubscribes from both listeners
    return () => {
      unsubscribeSnapshot();
    };
  });
  
  // Return a function that unsubscribes from both listeners
  return () => {
    unsubscribeAuth();
  };
};

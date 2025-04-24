import { doc, getDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { auth } from "@/lib/firebase";

export interface MoodData {
  mood: string;
  date: string;
  showSelection: boolean;
}

export const saveMood = async (mood: string) => {
  const user = auth.currentUser;
  if (!user) return;

  const today = new Date().toISOString().split('T')[0];
  const moodData: MoodData = {
    mood,
    date: today,
    showSelection: false,
  };

  const userRef = doc(db, "users", user.uid);
  const userDoc = await getDoc(userRef);

  if (userDoc.exists()) {
    const userData = userDoc.data();
    const moods = userData.moods || [];
    const todayMoodIndex = moods.findIndex((m: MoodData) => m.date === today);
    
    if (todayMoodIndex !== -1) {
      moods[todayMoodIndex] = moodData;
    } else {
      moods.push(moodData);
    }
    
    await updateDoc(userRef, { moods });
  }
};
export const getTodayMood = async (): Promise<MoodData | null> => {
  const user = auth.currentUser;
  if (!user) return null;

  const today = new Date().toISOString().split('T')[0];
  const userRef = doc(db, "users", user.uid);
  const userDoc = await getDoc(userRef);
  
  if (userDoc.exists()) {
    const userData = userDoc.data();
    const moods = userData.moods || [];
    const todayMood = moods.find((m: MoodData) => m.date === today);
    return todayMood?.mood || null;
  }
  
  return null;
}; 
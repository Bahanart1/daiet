"use client";

import { useState, useEffect } from 'react';
import { auth } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { onAuthStateChanged } from 'firebase/auth';

interface UserData {
  uid: string;
  email: string;
  name: string;
  onboardingCompleted: boolean;
  onboarding?: {
    gender: "male" | "female" | "other";
    height: number;
    weight: number;
    age: number;
    goal: "lose_weight" | "gain_weight" | "maintain";
    allergies?: string[];
    waterTarget: number;
    activityLevel: "low" | "moderate" | "high";
    dietPreference?: "vegetarian" | "vegan" | "omnivore";
  };
}

export const useGetUser = () => {
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            setUserData(userDoc.data() as UserData);
          } else {
            setError("User document not found");
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : "An error occurred");
        }
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { userData, loading, error };
};

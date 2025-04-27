import { useState } from "react";
import { OnboardingData, updateUserProfile } from "@/services/firestore/userService";
import { auth } from "@/lib/firebase";

export const useUpdateProfile = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateProfile = async (data: Partial<OnboardingData>) => {
    setLoading(true);
    setError(null);
    try {
      const user = auth.currentUser;
      if (!user) {
        throw new Error("User not authenticated");
      }
      const result = await updateUserProfile(user.uid, data);
      if (!result.success) {
        throw new Error(result.error);
      }
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { updateProfile, loading, error };
}; 
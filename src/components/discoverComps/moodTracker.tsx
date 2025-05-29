import React, { useEffect, useState, useCallback } from "react";
import {
  saveMood,
  subscribeToTodayMood,
} from "@/services/firestore/moodService";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { auth } from "@/lib/firebase";

const MoodTracker = () => {
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedMood, setSelectedMood] = useState<string>("");
  const moods = [
    {
      id: "amazing",
      emoji: "🤩",
      label: "Amazing",
      color: "from-green-400 to-green-500",
    },
    {
      id: "happy",
      emoji: "😊",
      label: "Happy",
      color: "from-daiet-green to-green-400",
    },
    {
      id: "okay",
      emoji: "😐",
      label: "Okay",
      color: "from-yellow-400 to-yellow-500",
    },
    {
      id: "tired",
      emoji: "😴",
      label: "Tired",
      color: "from-blue-400 to-blue-500",
    },
    {
      id: "stressed",
      emoji: "😰",
      label: "Stressed",
      color: "from-red-400 to-red-500",
    },
  ];
  // Function to handle saving mood to Firebase
  const handleSaveMood = async () => {
    // Don't proceed if no mood is selected
    if (!selectedMood) {
      toast.error("Please select a mood first.");
      return;
    }

    setSaving(true);
    try {
      const result = await saveMood(selectedMood);
      if (result.success) {
        toast.success("Your mood has been recorded for today.");
      } else {
        toast.error(result.error || "Failed to save mood");
      }
    } catch (error) {
      console.error("Error saving mood:", error);
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  // Function to load today's mood using subscription
  const setupMoodSubscription = useCallback(() => {
    setLoading(true);

    // Subscribe to real-time updates for today's mood
    const unsubscribe = subscribeToTodayMood((moodData) => {
      if (moodData && moodData.mood) {
        setSelectedMood(moodData.mood);
      } else {
        // If no mood is set for today, set selectedMood to empty string
        setSelectedMood("");
      }
      setLoading(false);
    });

    // Return cleanup function
    return unsubscribe;
  }, []);

  // Set up auth state listener to handle page refreshes
  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        // User is signed in, set up mood subscription
        const moodUnsubscribe = setupMoodSubscription();
        return () => moodUnsubscribe();
      } else {
        // User is signed out
        setLoading(false);
        setSelectedMood("");
      }
    });

    // Clean up the listener on component unmount
    return () => unsubscribe();
  }, [setupMoodSubscription]);
  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 animate-scale-in">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        How are you feeling today?
      </h3>

      {loading ? (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="w-12 h-12 animate-spin text-daiet-orange" />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-3 mb-4">
            {moods.map((mood) => (
              <button
                key={mood.id + selectedMood}
                onClick={() => setSelectedMood(mood.id)}
                className={`flex flex-col items-center p-3 rounded-xl transition-all duration-300 ${
                  selectedMood === mood.id
                    ? `bg-gradient-to-br ${mood.color} text-white shadow-lg scale-105`
                    : "bg-gray-50 hover:bg-gray-100 text-gray-600"
                }`}
              >
                <span className="text-2xl mb-1">{mood.emoji}</span>
                <span className="text-xs font-medium">{mood.label}</span>
              </button>
            ))}
          </div>

          <div className="text-center mb-4">
            <p className="text-sm text-gray-500">
              You&apos;re feeling{" "}
              <span className="font-medium text-daiet-orange">
                {moods.find((m) => m.id === selectedMood)?.label.toLowerCase()}
              </span>{" "}
              today
            </p>
          </div>

          <div className="text-center">
            <button
              onClick={handleSaveMood}
              disabled={saving}
              className={`px-4 py-2 rounded-lg bg-daiet-orange text-white font-medium text-sm hover:bg-daiet-orange/90 transition-colors ${
                saving ? "opacity-70 cursor-not-allowed" : ""
              }`}
            >
              {saving ? "Saving..." : "Save Mood"}
            </button>

            {/* Notification system replaced with Sonner toast */}
          </div>
        </>
      )}
    </div>
  );
};

export default MoodTracker;

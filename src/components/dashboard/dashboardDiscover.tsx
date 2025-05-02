import { useDisplayName } from "@/hooks/useDisplayName";
import {
  Loader2,
  Smile,
  Frown,
  Meh,
  Angry,
  RefreshCw,
  Plus,
  Minus,
  HeartHandshake,
  Utensils,
} from "lucide-react";
import { useEffect, useState } from "react";
import { saveMood, getTodayMood } from "@/services/firestore/moodService";
import {
  saveWaterIntake,
  getTodayWaterIntake,
} from "@/services/firestore/waterService";
import {
  addFoodEntry,
  getTodayFoodIntake,
} from "@/services/firestore/foodService";
import { toast } from "sonner";
import { useGetUser } from "@/hooks/useGetUser";

interface FoodEntry {
  name: string;
  calories: number;
  createdAt: Date;
}

interface FoodIntake {
  foods: FoodEntry[];
  totalCalories: number;
}

export default function DashboardDiscoverPage() {
  const { displayName, loading } = useDisplayName();
  const [todayMood, setTodayMood] = useState<string | null>(null);
  const [moodLoading, setMoodLoading] = useState(true);
  const [showMoodSelection, setShowMoodSelection] = useState<boolean | null>(
    null
  );
  const [waterAmount, setWaterAmount] = useState(0);
  const [waterLoading, setWaterLoading] = useState(true);
  const [foodInput, setFoodInput] = useState("");
  const [foodLoading, setFoodLoading] = useState(false);
  const [todayFoodIntake, setTodayFoodIntake] = useState<FoodIntake>({
    foods: [],
    totalCalories: 0,
  });
  const { userData } = useGetUser();
  useEffect(() => {
    const fetchTodayMood = async () => {
      try {
        const savedMoodData = localStorage.getItem("daietMood");
        if (savedMoodData) {
          const parsed = JSON.parse(savedMoodData);
          const today = new Date().toDateString();
          if (parsed.date === today) {
            setTodayMood(parsed.mood);
            setShowMoodSelection(false);
            setMoodLoading(false);
            return;
          }
        }
        const mood = await getTodayMood();
        if (mood?.mood) {
          setTodayMood(mood.mood);
          setShowMoodSelection(false);
        } else {
          setTodayMood(null);
          setShowMoodSelection(true);
        }
      } catch (error) {
        console.error("Error fetching today's mood:", error);
      } finally {
        setMoodLoading(false);
      }
    };

    const fetchTodayWater = async () => {
      try {
        const amount = await getTodayWaterIntake();
        setWaterAmount(amount as number);
      } catch (error) {
        console.error("Error fetching today's water intake:", error);
      } finally {
        setWaterLoading(false);
      }
    };

    const fetchTodayFood = async () => {
      try {
        const intake = await getTodayFoodIntake();
        setTodayFoodIntake(intake as FoodIntake);
      } catch (error) {
        console.error("Error fetching today&apos;s food intake:", error);
      }
    };

    fetchTodayMood();
    fetchTodayWater();
    fetchTodayFood();
  }, []);

  const handleMoodSelection = async (mood: string) => {
    try {
      await saveMood(mood);
      localStorage.setItem(
        "daietMood",
        JSON.stringify({ mood, date: new Date().toDateString() })
      );
      setTodayMood(mood);
      setShowMoodSelection(false);
      toast.success("Mood recorded successfully!");
    } catch (error) {
      console.error("Error saving mood:", error);
      toast.error("Failed to save mood. Please try again.");
    }
  };

  const handleRefreshMood = () => {
    setShowMoodSelection(true);
    setTodayMood(null);
  };

  const handleAddWater = async (amount: number) => {
    try {
      if (waterAmount + amount < 0) {
        toast.error("Water amount cannot be negative");
        return;
      }
      await saveWaterIntake(amount);
      setWaterAmount((prev) => prev + amount);
      toast.success("Water intake recorded!");
    } catch (error) {
      console.error("Error saving water intake:", error);
      toast.error("Failed to save water intake. Please try again.");
    }
  };

  const handleAddFood = async () => {
    if (!foodInput.trim()) {
      toast.error("Please enter a food name");
      return;
    }

    setFoodLoading(true);
    try {
      const result = await addFoodEntry(foodInput);
      if (result.success) {
        toast.success("Food entry added successfully!");
        setFoodInput("");
        // Refresh food intake data
        const intake = await getTodayFoodIntake();
        setTodayFoodIntake(intake as FoodIntake);
      } else {
        toast.error(result.error || "Failed to add food entry");
      }
    } catch (error) {
      console.error("Error adding food entry:", error);
      toast.error("Failed to add food entry");
    } finally {
      setFoodLoading(false);
    }
  };

  return (
    <div className="w-full bg-daiet-cream p-6 space-y-6">
      {loading ? (
        <div className="text-2xl text-daiet-orange">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        <div className="text-2xl font-semibold text-daiet-dark flex items-center">
          <span>Good to see you, {displayName}</span>
          <HeartHandshake className="w-8 h-8 ml-2 text-daiet-orange" />
        </div>
      )}

      {!moodLoading && (!todayMood || showMoodSelection) && (
        <div className="bg-white rounded-xl p-4 shadow-sm space-y-2">
          <h2 className="text-xl font-bold text-center text-daiet-dark">
            How was your day?
          </h2>
          <div className="md:flex items-center text-center justify-center gap-12">
            <button
              onClick={() => handleMoodSelection("angry")}
              className="p-2 rounded-full bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
            >
              <Angry className="w-7 h-7 md:w-10 md:h-10 text-red-500" />
            </button>
            <button
              onClick={() => handleMoodSelection("sad")}
              className="p-2 rounded-full bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
            >
              <Frown className="w-7 h-7 md:w-10 md:h-10 text-red-500" />
            </button>
            <button
              onClick={() => handleMoodSelection("neutral")}
              className="p-2 rounded-full bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
            >
              <Meh className="w-7 h-7 md:w-10 md:h-10 text-orange-500" />
            </button>
            <button
              onClick={() => handleMoodSelection("happy")}
              className="p-2 rounded-full bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
            >
              <Smile className="w-7 h-7 md:w-10 md:h-10 text-green-500" />
            </button>
          </div>
        </div>
      )}

      {todayMood && !showMoodSelection && (
        <div className="bg-white rounded-xl p-4 shadow-sm space-y-2">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-center text-daiet-dark">
              Today&apos;s Mood
            </h2>
            <button
              onClick={handleRefreshMood}
              className="p-2 rounded-full bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
            >
              <RefreshCw className="w-5 h-5 text-daiet-orange" />
            </button>
          </div>
          <div className="flex justify-center">
            {todayMood === "angry" && (
              <Angry className="w-10 h-10 text-red-500" />
            )}
            {todayMood === "sad" && (
              <Frown className="w-10 h-10 text-red-500" />
            )}
            {todayMood === "neutral" && (
              <Meh className="w-10 h-10 text-orange-500" />
            )}
            {todayMood === "happy" && (
              <Smile className="w-10 h-10 text-green-500" />
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl p-4 shadow-sm space-y-2">
        <h2 className="text-lg font-medium text-daiet-dark">
          Today&apos;s Summary
        </h2>
        <p className="text-sm text-gray-600">
          You&apos;ve logged 2 meals and drank 4 glasses of water today. Keep it
          up!
        </p>
      </div>
      <div className="bg-white rounded-xl p-4 shadow-sm">
        <h2 className="text-lg font-medium text-daiet-dark">
          Daiet Assistant says:
        </h2>
        <p className="text-sm text-gray-600 mt-2">
          Consider adding more fiber to your dinner for better digestion 🌿
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {waterLoading ? (
          <div className="text-2xl text-daiet-orange flex justify-center items-center">
            <Loader2 className="w-8 h-8 animate-spin " />
          </div>
        ) : (
          <div className="bg-white rounded-xl p-4 shadow-sm h-fit">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-md font-medium text-daiet-dark">
                Water Intake
              </h3>
              <button
                onClick={() => {
                  toast.error("Water intake reset!");
                  setWaterAmount(0);
                }}
                className="bg-daiet-orange text-white p-2 rounded-full"
              >
                <RefreshCw className="w-4 h-4 text-white" />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <button
                onClick={() =>
                  handleAddWater(-(userData?.onboarding?.waterTarget ?? 1) / 10)
                }
                className="p-2 rounded-full bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
              >
                <Minus className="w-5 h-5 text-daiet-orange" />
              </button>

              <div className="text-center">
                <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
                  <div
                    className="bg-daiet-green h-full"
                    style={{
                      width: `${Math.min(
                        (waterAmount /
                          (userData?.onboarding?.waterTarget || 1)) *
                          100,
                        100
                      )}%`,
                    }}
                  ></div>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {waterAmount} / {userData?.onboarding?.waterTarget} ml
                </p>
              </div>
              <button
                onClick={() =>
                  handleAddWater((userData?.onboarding?.waterTarget ?? 1) / 10)
                }
                className="p-2 rounded-full bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
              >
                <Plus className="w-5 h-5 text-daiet-orange" />
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="text-md font-medium text-daiet-dark mb-2">Calories</h3>
          <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
            <div
              className="bg-daiet-orange h-full"
              style={{
                width: `${Math.min(
                  (todayFoodIntake.totalCalories / 2000) * 100,
                  100
                )}%`,
              }}
            ></div>
          </div>
          <p className="text-sm text-gray-500 mt-1">
            {todayFoodIntake.totalCalories} / 2000 kcal
          </p>

          <div className="mt-4">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={foodInput}
                onChange={(e) => setFoodInput(e.target.value)}
                placeholder="Enter food name"
                className="flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-daiet-orange"
                onKeyPress={(e) => e.key === "Enter" && handleAddFood()}
              />
              <button
                onClick={handleAddFood}
                disabled={foodLoading}
                className="p-2 rounded-full bg-daiet-orange text-white hover:bg-daiet-green transition-colors disabled:opacity-50"
              >
                {foodLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Utensils className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          {todayFoodIntake.foods.length > 0 && (
            <div className="mt-4 max-h-[140px] overflow-y-auto">
              <h4 className="text-sm font-medium text-daiet-dark mb-2 sticky top-0 bg-white">
                Today&apos;s Foods
              </h4>
              <div className="space-y-2">
                {todayFoodIntake.foods.map((food, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center text-sm"
                  >
                    <span className="text-gray-600">{food.name}</span>
                    <span className="text-daiet-orange">
                      {food.calories} kcal
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

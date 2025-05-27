import { useDisplayName } from "@/hooks/useDisplayName";
import {
  Loader2,
  RefreshCw,
  HeartHandshake,
  GlassWater,
  Utensils,
} from "lucide-react";
import { useEffect, useState } from "react";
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
  const [waterAmount, setWaterAmount] = useState(0);
  const [waterLoading, setWaterLoading] = useState(true);
  const [foodInput, setFoodInput] = useState("");
  const [foodLoading, setFoodLoading] = useState(true);
  const [todayFoodIntake, setTodayFoodIntake] = useState<FoodIntake>({
    foods: [],
    totalCalories: 0,
  });
  const { userData } = useGetUser();
  useEffect(() => {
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
      } finally {
        setFoodLoading(false);
      }
    };

    fetchTodayWater();
    fetchTodayFood();
  }, [userData?.uid]);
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
            <h3 className="text-md font-medium text-daiet-dark mb-2">
              Water Intake
            </h3>
            <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
              <div
                className="bg-daiet-green h-full"
                style={{
                  width: `${Math.min(
                    (waterAmount / (userData?.onboarding?.waterTarget || 1)) *
                      100,
                    100
                  )}%`,
                }}
              ></div>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              {waterAmount} / {userData?.onboarding?.waterTarget} ml
            </p>

            <div className="flex items-center justify-between mt-4">
              <button
                onClick={() => handleAddWater(200)}
                className="flex flex-col items-center p-2 rounded-lg bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
              >
                <GlassWater className="w-4 h-4 text-daiet-orange" />
                <span className="text-xs mt-1">200ml</span>
              </button>

              <button
                onClick={() => handleAddWater(250)}
                className="flex flex-col items-center p-2 rounded-lg bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
              >
                <GlassWater className="w-5 h-5 text-daiet-orange" />
                <span className="text-xs mt-1">250ml</span>
              </button>

              <button
                onClick={() => handleAddWater(300)}
                className="flex flex-col items-center p-2 rounded-lg bg-daiet-cream hover:bg-daiet-orange/20 transition-colors"
              >
                <GlassWater className="w-6 h-6 text-daiet-orange" />
                <span className="text-xs mt-1">300ml</span>
              </button>

              <button
                onClick={() => {
                  toast.error("Water intake reset!");
                  setWaterAmount(0);
                }}
                className="flex flex-col items-center p-2 rounded-lg bg-daiet-orange hover:bg-daiet-orange/80 transition-colors"
              >
                <RefreshCw className="w-5 h-5 text-white" />
                <span className="text-xs mt-1 text-white">Reset</span>
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl p-4 shadow-sm">
          {foodLoading ? (
            <div className="text-2xl text-daiet-orange flex justify-center items-center">
              <Loader2 className="w-8 h-8 animate-spin " />
            </div>
          ) : (
            <>
              <h3 className="text-md font-medium text-daiet-dark mb-2">
                Calories
              </h3>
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
                    className="flex-1 md:px-3 px-2 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-daiet-orange"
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
                      <Utensils className="md:w-5 md:h-5 w-3 h-3" />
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
            </>
          )}
        </div>
      </div>
    </div>
  );
}

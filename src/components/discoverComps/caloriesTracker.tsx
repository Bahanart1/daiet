import React, { useEffect, useState, useCallback } from "react";
import {
  getTodayFoodIntake,
  addFoodEntry,
  deleteFoodEntry,
} from "@/services/firestore/foodService";
import { Loader2, Plus, Send, Calendar, Trash2 } from "lucide-react";
import { Timestamp } from "firebase/firestore";
import { auth } from "@/lib/firebase";
import { toast } from "sonner";
import { getCalorieGoal, saveCalorieGoal } from "@/services/firestore/userService";

const CaloriesSummary = () => {
  const [loading, setLoading] = useState(true);
  const [caloriesConsumed, setCaloriesConsumed] = useState(0);
  const [foods, setFoods] = useState<FoodEntry[]>([]);
  const [foodInput, setFoodInput] = useState("");
  const [addingFood, setAddingFood] = useState(false);
  const [deletingFood, setDeletingFood] = useState<number | null>(null);
  const [showFoodForm, setShowFoodForm] = useState(false);
  const [loadingCalorieGoal, setLoadingCalorieGoal] = useState(false);

  // Define the FoodEntry interface to match the structure from foodService
  interface FoodEntry {
    name: string;
    calories: number;
    createdAt: Timestamp;
  }

  // Define the FoodIntake interface to match the return type of getTodayFoodIntake
  interface FoodIntake {
    foods: FoodEntry[];
    totalCalories: number;
  }
  const [error, setError] = useState<string | null>(null);
  // Removed notification state in favor of Sonner toast

  // Track if calorie goal has been calculated yet
  const [calorieGoalCalculated, setCalorieGoalCalculated] = useState(false);
  // Track if we need to recalculate (weekly)
  const [needsRecalculation, setNeedsRecalculation] = useState(false);
  // Track when the goal was last calculated
  const [lastCalculatedDate, setLastCalculatedDate] = useState<string | null>(null);
  // These could be user settings in the future
  const [caloriesGoal, setCaloriesGoal] = useState(0);
  const caloriesBurned = 0;

  const remaining = caloriesGoal - caloriesConsumed + caloriesBurned;
  const percentage =
    caloriesGoal > 0 ? (caloriesConsumed / caloriesGoal) * 100 : 0;

  // Function to handle adding a new food entry
  const handleAddFood = async () => {
    if (!foodInput.trim()) {
      toast.error("Please enter a food name");
      return;
    }

    setAddingFood(true);
    try {
      const result = await addFoodEntry(foodInput.trim());
      if (result.success) {
        toast.success("Food added successfully");
        setFoodInput("");
        // Reload food intake data
        loadFoodIntake();
        setShowFoodForm(false);
      } else {
        toast.error(result.error || "Failed to add food");
      }
    } catch (err) {
      console.error("Error adding food:", err);
      toast.error("An error occurred while adding food");
    } finally {
      setAddingFood(false);
      // Removed setTimeout for notification as Sonner handles this automatically
    }
  };
  
  // Function to handle deleting a food entry
  const handleDeleteFood = async (index: number) => {
    setDeletingFood(index);
    try {
      const result = await deleteFoodEntry(index);
      if (result.success) {
        toast.success("Food deleted successfully");
        // Reload food intake data
        loadFoodIntake();
      } else {
        toast.error(result.error || "Failed to delete food");
      }
    } catch (err) {
      console.error("Error deleting food:", err);
      toast.error("An error occurred while deleting food");
    } finally {
      setDeletingFood(null);
    }
  };

  // Function to load calorie goal from Firebase
  const loadCalorieGoal = useCallback(async () => {
    try {
      // Only attempt to load if user is authenticated
      if (!auth.currentUser) {
        console.log("User not authenticated, skipping calorie goal load");
        return;
      }

      const result = await getCalorieGoal();
      
      if (result.error) {
        console.error("Error loading calorie goal:", result.error);
        setNeedsRecalculation(true);
        return;
      }
      
      if (result.calorieGoal > 0) {
        setCaloriesGoal(result.calorieGoal);
        setCalorieGoalCalculated(true);
        setNeedsRecalculation(result.needsRecalculation);
        
        try {
          // Format date to show when it was last calculated
          const userRef = await fetch('/api/user/profile');
          const userData = await userRef.json();
          if (userData.success && userData.data.calorieGoal?.lastCalculatedAt) {
            // Handle different timestamp formats that might come from Firestore
            let date;
            if (userData.data.calorieGoal.lastCalculatedAt.seconds) {
              // Handle Firestore Timestamp format
              date = new Date(userData.data.calorieGoal.lastCalculatedAt.seconds * 1000);
            } else if (userData.data.calorieGoal.lastCalculatedAt._seconds) {
              // Handle serialized Firestore Timestamp format
              date = new Date(userData.data.calorieGoal.lastCalculatedAt._seconds * 1000);
            } else if (typeof userData.data.calorieGoal.lastCalculatedAt === 'string') {
              // Handle string date format
              date = new Date(userData.data.calorieGoal.lastCalculatedAt);
            }
            
            // Only set the date if it's valid
            if (date && !isNaN(date.getTime())) {
              setLastCalculatedDate(date.toLocaleDateString());
            } else {
              console.log('Invalid date format:', userData.data.calorieGoal.lastCalculatedAt);
              // Use current date as fallback
              setLastCalculatedDate(new Date().toLocaleDateString());
            }
          }
        } catch (profileErr) {
          console.error("Error fetching user profile:", profileErr);
          // Continue even if profile fetch fails
        }
      } else {
        // No calorie goal found, needs calculation
        setNeedsRecalculation(true);
      }
    } catch (err) {
      console.error("Error loading calorie goal:", err);
      setNeedsRecalculation(true);
    }
  }, []);

  // Function to get personalized calorie goal from OpenAI
  const getPersonalizedCalorieGoal = useCallback(async () => {
    setLoadingCalorieGoal(true);

    // Create a toast ID for loading state
    const toastId = toast.loading(
      "Calculating your personalized calorie goal..."
    );

    try {
      const response = await fetch("/api/openai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: `Kullanıcının bilgilerine göre günlük alması gereken kalori miktarını hesapla ve sadece sayı olarak ver. Örneğin: "2100". Sadece sayı yaz, başka hiçbir şey yazma.`,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get calorie goal recommendation");
      }

      const data = await response.json();
      const calorieGoal = parseInt(data.result.trim());

      if (!isNaN(calorieGoal) && calorieGoal > 0) {
        // Update calorie goal state
        setCaloriesGoal(calorieGoal);
        // Mark as calculated
        setCalorieGoalCalculated(true);
        setNeedsRecalculation(false);
        
        // Save to Firebase
        const saveResult = await saveCalorieGoal(calorieGoal);
        if (!saveResult.success) {
          console.error("Error saving calorie goal:", saveResult.error);
        } else {
          // Update last calculated date
          setLastCalculatedDate(new Date().toLocaleDateString());
        }

        // Force the circle to update by recalculating percentage
        const newPercentage = (caloriesConsumed / calorieGoal) * 100;

        // Update the circle visualization immediately
        const circle = document.querySelector(
          ".text-daiet-orange"
        ) as SVGCircleElement;
        if (circle) {
          const circumference = 2 * Math.PI * 56;
          circle.style.strokeDashoffset = `${
            circumference * (1 - newPercentage / 100)
          }`;
        }

        // Update the loading toast with success message
        toast.success("Personalized calorie goal updated and saved", {
          id: toastId,
        });
      } else {
        // Update the loading toast with error message
        toast.error("Could not determine a personalized calorie goal", {
          id: toastId,
        });
      }
    } catch (err) {
      console.error("Error getting calorie goal:", err);
      // Update the loading toast with error message
      toast.error("Failed to get personalized calorie goal", {
        id: toastId,
      });
    } finally {
      setLoadingCalorieGoal(false);
    }
  }, [caloriesConsumed]);

  // Function to load food intake data - wrapped in useCallback to prevent recreation on each render
  const loadFoodIntake = useCallback(async () => {
    setLoading(true);
    try {
      const foodData = (await getTodayFoodIntake()) as FoodIntake;
      if (foodData) {
        setCaloriesConsumed(foodData.totalCalories);
        setFoods(foodData.foods || []);
      }
    } catch (err) {
      console.error("Error loading food intake:", err);
      setError("Failed to load your food intake data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // Set up auth state listener to handle page refreshes
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user) {
        // User is signed in
        loadFoodIntake();
        loadCalorieGoal();
      } else {
        // User is signed out
        setLoading(false);
        setCalorieGoalCalculated(false);
        setCaloriesGoal(0);
      }
    });
    
    // Clean up the listener on component unmount
    return () => unsubscribe();
  }, [loadFoodIntake, loadCalorieGoal]);
  
  // Effect to calculate goal if needed
  useEffect(() => {
    if (needsRecalculation && auth.currentUser && !loadingCalorieGoal) {
      getPersonalizedCalorieGoal();
    }
  }, [needsRecalculation, getPersonalizedCalorieGoal, loadingCalorieGoal]);

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 animate-scale-in">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Daily Calories</h3>
        <span className="text-2xl">🍎</span>
      </div>

      {error && (
        <div className="mb-4 p-2 bg-red-100 text-red-800 rounded-md text-sm">
          {error}
        </div>
      )}

      {/* Notification system replaced with Sonner toast */}

      {/* Main calorie display */}
      {loading ? (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="w-12 h-12 animate-spin text-daiet-orange" />
        </div>
      ) : (
        <div className="text-center mb-6">
          <div className="relative w-32 h-32 mx-auto mb-4">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                className="text-gray-100"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="transparent"
                strokeDasharray={`${2 * Math.PI * 56}`}
                strokeDashoffset={`${
                  2 * Math.PI * 56 * (1 - percentage / 100)
                }`}
                id="calorie-progress-circle"
                className="text-daiet-orange transition-all duration-1000 ease-out"
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-gray-800">
                {caloriesConsumed}
              </span>
              {calorieGoalCalculated ? (
                <span className="text-xs text-gray-500">of {caloriesGoal}</span>
              ) : (
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Loader2 className="w-3 h-3 animate-spin text-daiet-orange" />
                  <span>calculating goal...</span>
                </div>
              )}
            </div>
          </div>

          {calorieGoalCalculated ? (
            <p className="text-sm text-gray-600">
              <span className="font-medium text-daiet-green">{remaining}</span>{" "}
              calories remaining
            </p>
          ) : (
            <p className="text-sm text-gray-600 flex items-center justify-center gap-1">
              <Loader2 className="w-3 h-3 animate-spin text-daiet-orange" />
              <span>Calculating your daily goal...</span>
            </p>
          )}
        </div>
      )}

      {!loading && (
        <>
          {/* Breakdown */}
          <div className="space-y-3">
            <div className="flex items-center justify-between py-2 px-3 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-sm text-gray-700">Food</span>
              </div>
              <span className="text-sm font-medium text-gray-800">
                {caloriesConsumed}
              </span>
            </div>

            <div className="flex items-center justify-between py-2 px-3 bg-orange-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-daiet-orange rounded-full"></div>
                <span className="text-sm text-gray-700">Exercise</span>
              </div>
              <span className="text-sm font-medium text-gray-800">
                -{caloriesBurned}
              </span>
            </div>
          </div>

          {/* Food entries list and add food button */}
          <div className="mt-4">
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-sm font-medium text-gray-700">
                Today&apos;s Food
              </h4>
              <button
                onClick={() => setShowFoodForm(!showFoodForm)}
                className="text-xs flex items-center gap-1 text-daiet-orange hover:text-daiet-orange/80 transition-colors"
              >
                {showFoodForm ? (
                  "Cancel"
                ) : (
                  <>
                    <Plus size={14} /> Add Food
                  </>
                )}
              </button>
            </div>

            {/* Add food form */}
            {showFoodForm && (
              <div className="mb-3 p-3 bg-orange-50 rounded-lg">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={foodInput}
                    onChange={(e) => setFoodInput(e.target.value)}
                    placeholder="Enter food name"
                    className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-daiet-orange"
                    disabled={addingFood}
                  />
                  <button
                    onClick={handleAddFood}
                    disabled={addingFood || !foodInput.trim()}
                    className={`px-3 py-2 bg-daiet-orange text-white rounded-lg text-sm flex items-center gap-1 ${
                      addingFood
                        ? "opacity-70 cursor-not-allowed"
                        : "hover:bg-daiet-orange/90"
                    }`}
                  >
                    {addingFood ? (
                      "Adding..."
                    ) : (
                      <>
                        <Send size={14} /> Add
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  We&apos;ll calculate the calories for you!
                </p>
              </div>
            )}

            {/* Calorie goal recommendation button */}
            <div className="mb-3">
              <div className="space-y-2">
                <button
                  onClick={getPersonalizedCalorieGoal}
                  disabled={loadingCalorieGoal}
                  className={`w-full px-3 py-2 text-xs bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors ${
                    loadingCalorieGoal ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {loadingCalorieGoal ? (
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Calculating...</span>
                    </div>
                  ) : (
                    `${
                      needsRecalculation ? "Calculate" : "Recalculate"
                    } personalized calorie goal`
                  )}
                </button>
                
                {lastCalculatedDate && (
                  <div className="flex items-center justify-center gap-1 text-xs text-gray-500">
                    <Calendar className="w-3 h-3" />
                    <span>Last calculated: {lastCalculatedDate}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Food list */}
            {foods.length > 0 ? (
              <div className="max-h-40 overflow-y-auto pr-1">
                {foods.map((food, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 border-b border-gray-100 last:border-0"
                  >
                    <span className="text-sm text-gray-700">{food.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-800">
                        {food.calories} cal
                      </span>
                      <button
                        onClick={() => handleDeleteFood(index)}
                        disabled={deletingFood === index}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                        title="Delete food"
                      >
                        {deletingFood === index ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <Trash2 className="w-3 h-3" />
                        )}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-2">
                No food entries yet
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default CaloriesSummary;

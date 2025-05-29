import { db } from "@/lib/firebase";
import { Timestamp, doc, updateDoc, getDoc, setDoc } from "firebase/firestore";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import dayjs from "dayjs";

interface FoodEntry {
  name: string;
  calories: number;
  createdAt: Timestamp;
}

export const addFoodEntry = async (input: string): Promise<{ success: boolean; error?: string }> => {
  return new Promise((resolve, reject) => {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        reject(new Error("User not authenticated"));
        return;
      }

      try {
        const res = await fetch("/api/openai", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ 
            message: `Yemek: "${input}"
            Bu yemeğin 100 gramındaki ortalama kalori değerini sadece sayı olarak ver. 
            Örneğin: "250"
            Eğer yemeği bulamazsan "0" yaz.
            Sadece sayı yaz, başka hiçbir şey yazma.` 
          }),
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to get calorie information");
        const response = data.result.trim();

        if (response === "0") {
          resolve({ success: false, error: "Bu yemeği bulamadım. Lütfen başka bir yemek ismi girin." });
          return;
        }

        const calories = parseInt(response);
        if (isNaN(calories) || calories <= 0) {
          console.error("Invalid calorie value:", response); // Debug log
          resolve({ success: false, error: "Geçersiz kalori değeri. Lütfen tekrar deneyin." });
          return;
        }

        const today = dayjs().format("YYYY-MM-DD");

        // Get user's daily intake document
        const userRef = doc(db, "users", user.uid);
        const dailyIntakeRef = doc(userRef, "dailyIntake", today);
        const dailyIntakeDoc = await getDoc(dailyIntakeRef);

        // Create food entry
        const foodEntry: FoodEntry = {
          name: input,
          calories,
          createdAt: Timestamp.now(),
        };

        if (dailyIntakeDoc.exists()) {
          // Update existing daily intake
          const currentData = dailyIntakeDoc.data();
          const foods = currentData.foods || [];
          const totalCalories = (currentData.totalCalories || 0) + calories;

          await updateDoc(dailyIntakeRef, {
            foods: [...foods, foodEntry],
            totalCalories,
          });
        } else {
          // Create new daily intake
          await setDoc(dailyIntakeRef, {
            foods: [foodEntry],
            totalCalories: calories,
          });
        }

        resolve({ success: true });
      } catch (error) {
        console.error("Error adding food entry:", error);
        reject(error);
      }
    });
  });
};

export const getTodayFoodIntake = async () => {
  return new Promise((resolve, reject) => {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        reject(new Error("User not authenticated"));
        return;
      }

      try {
        const today = dayjs().format("YYYY-MM-DD");
        const userRef = doc(db, "users", user.uid);
        const dailyIntakeRef = doc(userRef, "dailyIntake", today);
        const dailyIntakeDoc = await getDoc(dailyIntakeRef);

        if (dailyIntakeDoc.exists()) {
          const data = dailyIntakeDoc.data();
          resolve({
            foods: data.foods || [],
            totalCalories: data.totalCalories || 0,
          });
        } else {
          resolve({
            foods: [],
            totalCalories: 0,
          });
        }
      } catch (error) {
        console.error("Error fetching today's food intake:", error);
        reject(error);
      }
    });
  });
};

/**
 * Deletes a food entry by its index from today's food intake
 * @param index The index of the food entry to delete
 * @returns Promise with success status and optional error message
 */
export const deleteFoodEntry = async (index: number): Promise<{ success: boolean; error?: string }> => {
  try {
    // Check if user is authenticated
    const user = auth.currentUser;
    if (!user) {
      console.error("Cannot delete food entry: User not authenticated");
      return { success: false, error: "User not authenticated" };
    }

    const today = dayjs().format("YYYY-MM-DD");
    const userRef = doc(db, "users", user.uid);
    const dailyIntakeRef = doc(userRef, "dailyIntake", today);
    const dailyIntakeDoc = await getDoc(dailyIntakeRef);

    if (!dailyIntakeDoc.exists()) {
      return { success: false, error: "No food entries found for today" };
    }

    const data = dailyIntakeDoc.data();
    const foods = data.foods || [];

    // Check if the index is valid
    if (index < 0 || index >= foods.length) {
      return { success: false, error: "Invalid food entry index" };
    }

    // Get the food entry to delete
    const foodToDelete = foods[index];
    const caloriesRemoved = foodToDelete.calories;

    // Remove the food entry from the array
    const updatedFoods = [...foods.slice(0, index), ...foods.slice(index + 1)];
    const updatedTotalCalories = (data.totalCalories || 0) - caloriesRemoved;

    // Update the document
    await updateDoc(dailyIntakeRef, {
      foods: updatedFoods,
      totalCalories: updatedTotalCalories,
    });

    return { success: true };
  } catch (error) {
    console.error("Error deleting food entry:", error);
    return { success: false, error: "Failed to delete food entry" };
  }
};
import { db } from "@/lib/firebase";
import { collection, addDoc, getDocs, query, where, Timestamp, doc, getDoc } from "firebase/firestore";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";

export const saveWaterIntake = async (amount: number) => {
  return new Promise((resolve, reject) => {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        reject(new Error("User not authenticated"));
        return;
      }

      try {
        const userRef = doc(db, "users", user.uid);
        const waterRef = collection(userRef, "waterIntake");
        
        await addDoc(waterRef, {
          amount,
          timestamp: Timestamp.now(),
        });
        resolve(true);
      } catch (error) {
        console.error("Error saving water intake:", error);
        reject(error);
      }
    });
  });
};

export const getTodayWaterIntake = async () => {
  return new Promise((resolve, reject) => {
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        reject(new Error("User not authenticated"));
        return;
      }

      try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const userRef = doc(db, "users", user.uid);
        const waterRef = collection(userRef, "waterIntake");
        
        const q = query(
          waterRef,
          where("timestamp", ">=", Timestamp.fromDate(today))
        );

        const querySnapshot = await getDocs(q);
        let totalAmount = 0;

        querySnapshot.forEach((doc) => {
          totalAmount += doc.data().amount;
        });

        resolve(totalAmount);
      } catch (error) {
        console.error("Error fetching today's water intake:", error);
        reject(error);
      }
    });
  });
}; 
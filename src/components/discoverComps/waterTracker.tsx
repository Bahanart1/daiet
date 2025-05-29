import React, { useState, useEffect } from "react";
import {
  saveWaterIntake,
  getTodayWaterIntake,
  resetWaterIntake,
} from "@/services/firestore/waterService";
import { toast } from "sonner";

const WaterTracker = () => {
  const [waterIntake, setWaterIntake] = useState(0);
  const [loading, setLoading] = useState(true);
  const goal = 8;
  const percentage = Math.min((waterIntake / goal) * 100, 100);

  useEffect(() => {
    const fetchWaterIntake = async () => {
      try {
        setLoading(true);
        const amount = await getTodayWaterIntake();
        setWaterIntake(typeof amount === "number" ? amount : 0);
      } catch (error) {
        console.error("Error fetching water intake:", error);
        toast.error("Failed to load water intake data");
      } finally {
        setLoading(false);
      }
    };
    fetchWaterIntake();
  }, []);
  const addWater = async () => {
    if (waterIntake < goal) {
      try {
        await saveWaterIntake(1);
        setWaterIntake((prev) => prev + 1);
      } catch (error) {
        console.error("Error adding water:", error);
        toast.error("Failed to record water intake");
      }
    }
  };
  const removeWater = async () => {
    if (waterIntake > 0) {
      try {
        // Since we can't directly remove a specific water intake record,
        // we'll reset all records and then add back the new amount
        await resetWaterIntake();
        const newAmount = waterIntake - 1;
        if (newAmount > 0) {
          // Add back the new amount (one glass at a time)
          for (let i = 0; i < newAmount; i++) {
            await saveWaterIntake(1);
          }
        }
        setWaterIntake(newAmount);
      } catch (error) {
        console.error("Error removing water:", error);
        toast.error("Failed to update water intake");
      }
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 animate-scale-in flex items-center justify-center h-[240px]">
        <div className="animate-pulse flex space-x-2">
          <div className="h-3 w-3 bg-daiet-green rounded-full"></div>
          <div className="h-3 w-3 bg-daiet-green rounded-full"></div>
          <div className="h-3 w-3 bg-daiet-green rounded-full"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300 animate-scale-in">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Water Intake</h3>
        <span className="text-2xl">💧</span>
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-600">Daily Goal</span>
          <span className="text-sm font-medium text-gray-800">
            {waterIntake}/{goal} glasses
          </span>
        </div>

        <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-daiet-green to-blue-400 rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="mt-2 text-center">
          <span className="text-lg font-bold text-daiet-green">
            {Math.round(percentage)}%
          </span>
          <span className="text-sm text-gray-500 ml-1">complete</span>
        </div>
      </div>

      <div className="flex items-center justify-center space-x-4">
        <button
          onClick={removeWater}
          disabled={waterIntake === 0}
          className=" w-10 h-10 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-gray-600 transition-colors duration-200"
        >
          -
        </button>

        <div className="flex space-x-1">
          {Array.from({ length: goal }, (_, i) => (
            <div
              key={i}
              className={`w-2 h-2 md:w-4 md:h-4 lg:w-6 lg:h-6 rounded-full transition-all duration-300 ${
                i < waterIntake
                  ? "bg-gradient-to-br from-daiet-green to-blue-400 scale-110"
                  : "bg-gray-200"
              }`}
            />
          ))}
        </div>

        <button
          onClick={addWater}
          disabled={waterIntake >= goal}
          className="w-10 h-10 rounded-full bg-daiet-orange hover:bg-daiet-orange/80 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-white transition-colors duration-200"
        >
          +
        </button>
      </div>

      {waterIntake >= goal && (
        <div className="mt-4 text-center">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-daiet-green/20 text-daiet-green text-sm font-medium">
            🎉 Goal achieved!
          </span>
        </div>
      )}
    </div>
  );
};

export default WaterTracker;

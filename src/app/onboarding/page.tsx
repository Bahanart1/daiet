"use client";

import { useState } from "react";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
interface ValidationRules {
  height: { min: number; max: number };
  weight: { min: number; max: number };
  waterTarget: { min: number; max: number };
  age: { min: number; max: number };
}
const validationRules: ValidationRules = {
  height: { min: 100, max: 250 },
  weight: { min: 30, max: 300 },
  waterTarget: { min: 0, max: 5000 },
  age: { min: 13, max: 120 },
};
export default function OnboardingPage() {
  const { formData, setFormData, handleOnboarding } = useOnboarding();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();
  const validateInput = (name: string, value: number): boolean => {
    if (name in validationRules) {
      const rules = validationRules[name as keyof ValidationRules];
      if (value < rules.min || value > rules.max) {
        setErrors((prev) => ({
          ...prev,
          [name]: `${name} must be between ${rules.min} and ${rules.max}`,
        }));
        return false;
      }
    }
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors[name];
      return newErrors;
    });
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const heightValid = validateInput("height", formData.height ?? 0);
    const weightValid = validateInput("weight", formData.weight ?? 0);
    const waterTargetValid = validateInput(
      "waterTarget",
      formData.waterTarget ?? 0
    );
    const ageValid = validateInput("age", formData.age ?? 0);
    if (!heightValid || !weightValid || !waterTargetValid || !ageValid) {
      toast.error("Please check your input values");
      return;
    }
    setLoading(true);
    try {
      await handleOnboarding();
      toast.success("Onboarding completed successfully!");
      router.push("/dashboard");
    } catch (error: unknown) {
      console.error("Onboarding error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const numericValue =
      name === "height" ||
      name === "weight" ||
      name === "waterTarget" ||
      name === "age"
        ? Number(value)
        : value;

    if (typeof numericValue === "number") {
      validateInput(name, numericValue);
    }

    setFormData((prev) => ({
      ...prev,
      [name]: numericValue,
    }));
  };
  return (
    <div className="min-h-screen flex items-center justify-center bg-daiet-cream p-4">
      <div className="bg-white/80 backdrop-blur-md shadow-xl rounded-3xl p-8 max-w-2xl w-full space-y-6">
        <h1 className="text-3xl font-bold text-center text-daiet-dark">
          Complete Your Profile
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-daiet-dark">
              Gender
            </label>
            <div className="relative">
              <select
                name="gender"
                value={formData.gender || ""}
                onChange={handleChange}
                required
                className="appearance-none block w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-daiet-orange focus:border-daiet-orange shadow-sm"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-daiet-dark">
                Age
              </label>
              <input
                type="number"
                name="age"
                value={formData.age || ""}
                onChange={handleChange}
                required
                min={validationRules.age.min}
                max={validationRules.age.max}
                className="w-full px-4 py-2 border rounded-md"
              />
              {errors.age && (
                <p className="text-red-500 text-sm mt-1">{errors.age}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-daiet-dark">
                Height (cm)
              </label>
              <input
                type="number"
                name="height"
                value={formData.height || ""}
                onChange={handleChange}
                required
                min={validationRules.height.min}
                max={validationRules.height.max}
                className="w-full px-4 py-2 border rounded-md"
              />
              {errors.height && (
                <p className="text-red-500 text-sm mt-1">{errors.height}</p>
              )}
            </div>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-daiet-dark">
                Weight (kg)
              </label>
              <input
                type="number"
                name="weight"
                value={formData.weight || ""}
                onChange={handleChange}
                required
                min={validationRules.weight.min}
                max={validationRules.weight.max}
                className="w-full px-4 py-2 border rounded-md"
              />
              {errors.weight && (
                <p className="text-red-500 text-sm mt-1">{errors.weight}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-daiet-dark">
              Goal
            </label>
            <div className="relative">
              <select
                name="goal"
                value={formData.goal || ""}
                onChange={handleChange}
                required
                className="appearance-none block w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-daiet-orange focus:border-daiet-orange shadow-sm"
              >
                <option value="">Select goal</option>
                <option value="lose_weight">Lose Weight</option>
                <option value="gain_weight">Gain Weight</option>
                <option value="maintain">Maintain Weight</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-daiet-dark">
              Activity Level
            </label>
            <div className="relative">
              <select
                name="activityLevel"
                value={formData.activityLevel || ""}
                onChange={handleChange}
                required
                className="appearance-none block w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-daiet-orange focus:border-daiet-orange shadow-sm"
              >
                <option value="">Select activity level</option>
                <option value="low">Low</option>
                <option value="moderate">Moderate</option>
                <option value="high">High</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-daiet-dark">
              Diet Preference
            </label>
            <div className="relative">
              <select
                name="dietPreference"
                value={formData.dietPreference || ""}
                onChange={handleChange}
                className="appearance-none block w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-daiet-orange focus:border-daiet-orange shadow-sm"
              >
                <option value="">Select diet preference</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="omnivore">Omnivore</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <svg
                  className="w-4 h-4 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-daiet-dark">
              Water Target (ml)
            </label>
            <input
              type="number"
              name="waterTarget"
              value={formData.waterTarget || ""}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border rounded-md"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-daiet-dark">
              Allergies (comma separated)
            </label>
            <input
              type="text"
              name="allergies"
              value={formData.allergies?.join(", ") || ""}
              onChange={(e) => {
                const allergies = e.target.value
                  .split(",")
                  .map((a) => a.trim());
                setFormData((prev) => ({ ...prev, allergies }));
              }}
              className="w-full px-4 py-2 border rounded-md"
              placeholder="e.g. peanuts, shellfish, dairy"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-daiet-orange text-white py-2 rounded-md hover:bg-daiet-green transition cursor-pointer flex items-center justify-center"
          >
            {loading ? (
              <Loader2 className="w-6 h-6 animate-spin" />
            ) : (
              "Complete Profile"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

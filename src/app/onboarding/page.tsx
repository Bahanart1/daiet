"use client";

import { useState } from "react";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, ChevronLeft } from "lucide-react";
import { ErrorService } from "@/services/errorService";
import { validateForm, onboardingValidationRules } from "@/utils/validation";
import Image from "next/image";
import { motion } from "framer-motion";

export default function OnboardingPage() {
  const { formData, setFormData, handleOnboarding } = useOnboarding();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const numericValue = ["age", "height", "weight", "waterTarget"].includes(
      name
    )
      ? Number(value)
      : value;

    setFormData((prev) => ({
      ...prev,
      [name]: numericValue,
    }));

    // Validate the current field and clear error if valid
    const validationErrors = validateForm(
      { [name]: numericValue },
      {
        [name]:
          onboardingValidationRules[
            name as keyof typeof onboardingValidationRules
          ],
      }
    );

    // If there's no error for this field, remove it from errors
    if (!validationErrors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    const numericValue = ["age", "height", "weight", "waterTarget"].includes(
      name
    )
      ? Number(value)
      : value;

    const validationErrors = validateForm(
      { [name]: numericValue },
      {
        [name]:
          onboardingValidationRules[
            name as keyof typeof onboardingValidationRules
          ],
      }
    );
    setErrors((prev) => ({
      ...prev,
      ...validationErrors,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm(
      formData as Record<string, string | number>,
      onboardingValidationRules
    );
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      toast.error("Lütfen form alanlarını kontrol edin");
      return;
    }

    setLoading(true);
    try {
      await handleOnboarding();
      toast.success("Profiliniz başarıyla oluşturuldu!");
      router.push("/dashboard");
    } catch (error) {
      const errorMessage = ErrorService.handleError(error, "Onboarding");
      setErrors({ submit: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-daiet-cream">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-white rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <button
                onClick={() => router.back()}
                className="flex items-center text-daiet-dark hover:text-daiet-orange transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Back</span>
              </button>
              <Image
                src="/logo-notext.webp"
                alt="Daiet Logo"
                width={50}
                height={50}
                className="object-contain"
              />
            </div>

            <h2 className="text-3xl font-bold text-center text-daiet-dark mb-2">
              Update Your Profile Information
            </h2>
            <p className="text-center text-gray-600 mb-8">
              Enter your information to create your personalized nutrition plan
            </p>

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-daiet-dark">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender || ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-daiet-orange focus:border-transparent"
                  >
                    <option value="">Select</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-daiet-dark">
                    Age
                  </label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age || ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    min={onboardingValidationRules.age.min}
                    max={onboardingValidationRules.age.max}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-daiet-orange focus:border-transparent ${
                      errors.age ? "border-red-500" : ""
                    }`}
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
                    onBlur={handleBlur}
                    required
                    min={onboardingValidationRules.height.min}
                    max={onboardingValidationRules.height.max}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-daiet-orange focus:border-transparent ${
                      errors.height ? "border-red-500" : ""
                    }`}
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
                    onBlur={handleBlur}
                    required
                    min={onboardingValidationRules.weight.min}
                    max={onboardingValidationRules.weight.max}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-daiet-orange focus:border-transparent ${
                      errors.weight ? "border-red-500" : ""
                    }`}
                  />
                  {errors.weight && (
                    <p className="text-red-500 text-sm mt-1">{errors.weight}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-daiet-dark">
                    Activity Level
                  </label>
                  <select
                    name="activityLevel"
                    value={formData.activityLevel || ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-daiet-orange focus:border-transparent"
                  >
                    <option value="">Select</option>
                    <option value="low">Low (Sedentary)</option>
                    <option value="moderate">Moderate (Lightly Active)</option>
                    <option value="high">High (Very Active)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-daiet-dark">
                    Diet Preference
                  </label>
                  <select
                    name="dietPreference"
                    value={formData.dietPreference || ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-daiet-orange focus:border-transparent"
                  >
                    <option value="">Select</option>
                    <option value="omnivore">Omnivore</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-daiet-dark">
                    Daily Water Target (ml)
                  </label>
                  <input
                    type="number"
                    name="waterTarget"
                    value={formData.waterTarget || ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    min={onboardingValidationRules.waterTarget.min}
                    max={onboardingValidationRules.waterTarget.max}
                    className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-daiet-orange focus:border-transparent ${
                      errors.waterTarget ? "border-red-500" : ""
                    }`}
                  />
                  {errors.waterTarget && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.waterTarget}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-daiet-dark">
                    Goal
                  </label>
                  <select
                    name="goal"
                    value={formData.goal || ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    required
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-daiet-orange focus:border-transparent"
                  >
                    <option value="">Select</option>
                    <option value="lose_weight">Lose Weight</option>
                    <option value="gain_weight">Gain Weight</option>
                    <option value="maintain">Maintain Weight</option>
                  </select>
                </div>
              </div>

              {errors.submit && (
                <p className="text-red-500 text-sm text-center">
                  {errors.submit}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-daiet-orange text-white py-3 rounded-lg hover:bg-daiet-green transition-all duration-300 transform hover:scale-[1.02] ${
                  loading ? "opacity-50 cursor-not-allowed" : ""
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <Loader2 className="animate-spin h-5 w-5 mr-2" />
                    Saving...
                  </div>
                ) : (
                  "Save and Continue"
                )}
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

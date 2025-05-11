"use client";

import { useState } from "react";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { ErrorService } from "@/services/errorService";
import { validateForm, onboardingValidationRules } from "@/utils/validation";

export default function OnboardingPage() {
  const { formData, setFormData, handleOnboarding } = useOnboarding();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const numericValue = name === "displayName" ? value : Number(value);

    setFormData((prev) => ({
      ...prev,
      [name]: numericValue,
    }));

    // Anlık validasyon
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
    // Tüm form validasyonu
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
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-center text-daiet-dark mb-8">
            Profil Bilgilerinizi Güncelleyin
          </h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-daiet-dark">
                  Yaş
                </label>
                <input
                  type="number"
                  name="age"
                  value={formData.age || ""}
                  onChange={handleChange}
                  required
                  min={onboardingValidationRules.age.min}
                  max={onboardingValidationRules.age.max}
                  className={`w-full px-4 py-2 border rounded-md ${
                    errors.age ? "border-red-500" : ""
                  }`}
                />
                {errors.age && (
                  <p className="text-red-500 text-sm mt-1">{errors.age}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-daiet-dark">
                  Boy (cm)
                </label>
                <input
                  type="number"
                  name="height"
                  value={formData.height || ""}
                  onChange={handleChange}
                  required
                  min={onboardingValidationRules.height.min}
                  max={onboardingValidationRules.height.max}
                  className={`w-full px-4 py-2 border rounded-md ${
                    errors.height ? "border-red-500" : ""
                  }`}
                />
                {errors.height && (
                  <p className="text-red-500 text-sm mt-1">{errors.height}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-daiet-dark">
                  Kilo (kg)
                </label>
                <input
                  type="number"
                  name="weight"
                  value={formData.weight || ""}
                  onChange={handleChange}
                  required
                  min={onboardingValidationRules.weight.min}
                  max={onboardingValidationRules.weight.max}
                  className={`w-full px-4 py-2 border rounded-md ${
                    errors.weight ? "border-red-500" : ""
                  }`}
                />
                {errors.weight && (
                  <p className="text-red-500 text-sm mt-1">{errors.weight}</p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-daiet-dark">
                  Günlük Su Hedefi (ml)
                </label>
                <input
                  type="number"
                  name="waterTarget"
                  value={formData.waterTarget || ""}
                  onChange={handleChange}
                  required
                  min={onboardingValidationRules.waterTarget.min}
                  max={onboardingValidationRules.waterTarget.max}
                  className={`w-full px-4 py-2 border rounded-md ${
                    errors.waterTarget ? "border-red-500" : ""
                  }`}
                />
                {errors.waterTarget && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.waterTarget}
                  </p>
                )}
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
              className={`w-full bg-daiet-orange text-white py-2 rounded-md hover:bg-daiet-green transition ${
                loading ? "opacity-50 cursor-not-allowed" : ""
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <Loader2 className="animate-spin h-5 w-5 mr-2" />
                  Kaydediliyor...
                </div>
              ) : (
                "Kaydet"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

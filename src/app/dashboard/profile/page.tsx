"use client";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import Image from "next/image";
import { useDisplayName } from "@/hooks/useDisplayName";
import { logoutUser } from "@/services/firestore/userService";
import {
  Loader2,
  User,
  Scale,
  Ruler,
  Droplets,
  Target,
  Activity,
  Utensils,
  LogOut,
  Calendar,
  Edit,
} from "lucide-react";
import { useGetUser } from "@/hooks/useGetUser";
import { useUpdateProfile } from "@/hooks/useUpdateProfile";
import { useState } from "react";
import { toast } from "sonner";
import { OnboardingData } from "@/services/firestore/userService";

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

export default function ProfilePage() {
  const {
    displayName,
    loading: displayNameLoading,
    userImage,
  } = useDisplayName();
  const {
    userData,
    loading: userDataLoading,
    error: userDataError,
  } = useGetUser();
  const { updateProfile, loading: updateLoading } = useUpdateProfile();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<OnboardingData>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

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

  const handleEditClick = () => {
    if (userData?.onboarding) {
      setIsEditing(true);
      setFormData(userData.onboarding);
      setErrors({});
    }
  };

  const handleSave = async () => {
    // Validate all numeric fields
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

    const success = await updateProfile(formData);
    if (success) {
      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } else {
      toast.error("Failed to update profile");
    }
  };

  const handleChange = (
    field: keyof OnboardingData,
    value: string | number
  ) => {
    if (typeof value === "number") {
      validateInput(field, value);
    }

    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <DashboardLayout>
      {userDataError && (
        <div className="h-screen flex justify-center items-center">
          <p className="text-daiet-dark">{userDataError}</p>
        </div>
      )}
      {displayNameLoading || userDataLoading ? (
        <div className="h-screen flex justify-center items-center">
          <Loader2 className="h-12 w-12 text-daiet-orange animate-spin" />
        </div>
      ) : (
        <div className="max-w-2xl mx-auto mt-12 p-6 bg-white/60 backdrop-blur-md rounded-3xl shadow-md space-y-6">
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-daiet-dark">Profile</h1>
            {!isEditing ? (
              <button
                onClick={handleEditClick}
                className="flex items-center gap-2 text-daiet-orange hover:text-daiet-green transition-colors"
              >
                <Edit className="w-5 h-5" />
                Edit Profile
              </button>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-daiet-dark hover:text-daiet-orange transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={updateLoading}
                  className="flex items-center gap-2 bg-daiet-orange text-white px-4 py-2 rounded-xl hover:bg-daiet-green transition-colors disabled:opacity-50"
                >
                  {updateLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full overflow-hidden shadow-lg">
              <Image
                src={userImage || "/dashboard/default-profile.webp"}
                alt="Profile Picture"
                width={96}
                height={96}
                priority={true}
                placeholder="blur"
                blurDataURL="/dashboard/default-profile.webp"
                className="object-cover w-full h-full"
              />
            </div>
            <h2 className="text-xl md:text-2xl font-semibold text-daiet-dark">
              {displayName || "Kullanıcı Adı"}
            </h2>
            <p className="text-daiet-dark/80">{userData?.email}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <User className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Gender</p>
                {isEditing ? (
                  <select
                    value={formData.gender || ""}
                    onChange={(e) => handleChange("gender", e.target.value)}
                    className="w-full px-2 py-1 border rounded-md"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                ) : (
                  <p className="font-medium text-daiet-dark">
                    {userData?.onboarding?.gender === "male"
                      ? "Male"
                      : userData?.onboarding?.gender === "female"
                      ? "Female"
                      : "Other"}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Calendar className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Age</p>
                {isEditing ? (
                  <div>
                    <input
                      type="number"
                      value={formData.age || ""}
                      onChange={(e) =>
                        handleChange("age", Number(e.target.value))
                      }
                      min={validationRules.age.min}
                      max={validationRules.age.max}
                      className="w-full px-2 py-1 border rounded-md"
                    />
                    {errors.age && (
                      <p className="text-red-500 text-sm mt-1">{errors.age}</p>
                    )}
                  </div>
                ) : (
                  <p className="font-medium text-daiet-dark">
                    {userData?.onboarding?.age} years
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Scale className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Weight</p>
                {isEditing ? (
                  <div>
                    <input
                      type="number"
                      value={formData.weight || ""}
                      onChange={(e) =>
                        handleChange("weight", Number(e.target.value))
                      }
                      min={validationRules.weight.min}
                      max={validationRules.weight.max}
                      className="w-full px-2 py-1 border rounded-md"
                    />
                    {errors.weight && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.weight}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-medium text-daiet-dark">
                    {userData?.onboarding?.weight} kg
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Ruler className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Height</p>
                {isEditing ? (
                  <div>
                    <input
                      type="number"
                      value={formData.height || ""}
                      onChange={(e) =>
                        handleChange("height", Number(e.target.value))
                      }
                      min={validationRules.height.min}
                      max={validationRules.height.max}
                      className="w-full px-2 py-1 border rounded-md"
                    />
                    {errors.height && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.height}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-medium text-daiet-dark">
                    {userData?.onboarding?.height} cm
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Droplets className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Water Target</p>
                {isEditing ? (
                  <div>
                    <input
                      type="number"
                      value={formData.waterTarget || ""}
                      onChange={(e) =>
                        handleChange("waterTarget", Number(e.target.value))
                      }
                      min={validationRules.waterTarget.min}
                      max={validationRules.waterTarget.max}
                      className="w-full px-2 py-1 border rounded-md"
                    />
                    {errors.waterTarget && (
                      <p className="text-red-500 text-sm mt-1">
                        {errors.waterTarget}
                      </p>
                    )}
                  </div>
                ) : (
                  <p className="font-medium text-daiet-dark">
                    {userData?.onboarding?.waterTarget} ml
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Target className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Goal</p>
                {isEditing ? (
                  <select
                    value={formData.goal || ""}
                    onChange={(e) => handleChange("goal", e.target.value)}
                    className="w-full px-2 py-1 border rounded-md"
                  >
                    <option value="lose_weight">Lose Weight</option>
                    <option value="gain_weight">Gain Weight</option>
                    <option value="maintain">Maintain Weight</option>
                  </select>
                ) : (
                  <p className="font-medium text-daiet-dark">
                    {userData?.onboarding?.goal === "lose_weight"
                      ? "Lose Weight"
                      : userData?.onboarding?.goal === "gain_weight"
                      ? "Gain Weight"
                      : "Maintain Weight"}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Activity className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Activity Level</p>
                {isEditing ? (
                  <select
                    value={formData.activityLevel || ""}
                    onChange={(e) =>
                      handleChange("activityLevel", e.target.value)
                    }
                    className="w-full px-2 py-1 border rounded-md"
                  >
                    <option value="low">Low</option>
                    <option value="moderate">Moderate</option>
                    <option value="high">High</option>
                  </select>
                ) : (
                  <p className="font-medium text-daiet-dark">
                    {userData?.onboarding?.activityLevel === "low"
                      ? "Low"
                      : userData?.onboarding?.activityLevel === "moderate"
                      ? "Moderate"
                      : "High"}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-4 bg-white/50 rounded-xl">
              <Utensils className="w-6 h-6 text-daiet-orange" />
              <div>
                <p className="text-sm text-daiet-dark/60">Diet Preference</p>
                {isEditing ? (
                  <select
                    value={formData.dietPreference || ""}
                    onChange={(e) =>
                      handleChange("dietPreference", e.target.value)
                    }
                    className="w-full px-2 py-1 border rounded-md"
                  >
                    <option value="vegetarian">Vegetarian</option>
                    <option value="vegan">Vegan</option>
                    <option value="omnivore">Omnivore</option>
                  </select>
                ) : (
                  <p className="font-medium text-daiet-dark">
                    {userData?.onboarding?.dietPreference === "vegetarian"
                      ? "Vegetarian"
                      : userData?.onboarding?.dietPreference === "vegan"
                      ? "Vegan"
                      : "Omnivore"}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="flex justify-center mt-8">
            <button
              className="flex items-center gap-2 cursor-pointer text-lg bg-red-500 px-6 py-2 rounded-xl text-daiet-cream hover:bg-red-400 transition-colors duration-300"
              onClick={() => logoutUser()}
            >
              <LogOut className="w-5 h-5" />
              Logout
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

"use client";
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  ChevronRight,
  ChevronLeft,
  User,
  Target,
  Calendar,
  BarChart,
  Check,
  Loader2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { saveOnboardingData } from "@/services/firestore/userService";
import { OnboardingData } from "@/services/firestore/userService";
import { useDisplayName } from "@/hooks/useDisplayName";

const OnboardingPage = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [userInfo, setUserInfo] = useState({
    name: "",
    age: "",
    weight: "",
    height: "",
    goal: "",
    activityLevel: "",
    gender: "other",
    waterTarget: 2000, // Default water target in ml
  });
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { displayName, loading: displayNameLoading } = useDisplayName();

  // Check authentication state when component mounts
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserId(user.uid);
        // Pre-fill name if available
        if (user.displayName && !userInfo.name) {
          setUserInfo((prev) => ({ ...prev, name: user.displayName || "" }));
        }
      } else {
        // Redirect to login if not authenticated
        router.push("/login");
      }
    });

    return () => unsubscribe();
  }, [router, userInfo.name]);

  const steps = [
    {
      title: `Welcome to Daiet, ${displayName} `,
      icon: User,
      content: (
        <div className="text-center space-y-4">
          <div className="w-24 h-24 mx-auto bg-gradient-to-r from-daiet-orange to-daiet-green rounded-full flex items-center justify-center">
            {displayNameLoading ? (
              <Loader2 className="w-6 h-6 text-white animate-spin" />
            ) : (
              <h1 className="text-2xl font-bold text-white">
                {displayName?.charAt(0).toUpperCase()}
              </h1>
            )}
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            Get Ready to Transform Your Health!
          </h2>
          <p className="text-gray-600">
            Daiet is your AI-powered companion for tracking nutrition,
            monitoring progress, and achieving your health goals.
          </p>
        </div>
      ),
    },
    {
      title: "Tell Us About Yourself",
      icon: User,
      content: (
        <div className="space-y-4">
          <div>
            <Label htmlFor="gender">Gender</Label>
            <select
              id="gender"
              value={userInfo.gender}
              onChange={(e) =>
                setUserInfo({
                  ...userInfo,
                  gender: e.target.value as "male" | "female" | "other",
                })
              }
              className="w-full p-2 border rounded"
            >
              <option value="other">Prefer not to say</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="age">Age</Label>
              <select
                id="age"
                value={userInfo.age}
                onChange={(e) =>
                  setUserInfo({ ...userInfo, age: e.target.value })
                }
                className="w-full p-2 border rounded"
              >
                <option value="">Select age</option>
                {[...Array(87)].map((_, i) => (
                  <option key={i + 13} value={i + 13}>
                    {i + 13}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="weight">Weight (kg)</Label>
              <select
                id="weight"
                value={userInfo.weight}
                onChange={(e) =>
                  setUserInfo({ ...userInfo, weight: e.target.value })
                }
                className="w-full p-2 border rounded"
              >
                <option value="">Select weight</option>
                {[...Array(150)].map((_, i) => (
                  <option key={i + 30} value={i + 30}>
                    {i + 30}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <Label htmlFor="height">Height (cm)</Label>
            <select
              id="height"
              value={userInfo.height}
              onChange={(e) =>
                setUserInfo({ ...userInfo, height: e.target.value })
              }
              className="w-full p-2 border rounded"
            >
              <option value="">Select height</option>
              {[...Array(131)].map((_, i) => (
                <option key={i + 100} value={i + 100}>
                  {i + 100}
                </option>
              ))}
            </select>
          </div>
        </div>
      ),
    },
    {
      title: "What's Your Goal?",
      icon: Target,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600 text-center mb-6">
            Select your primary health goal
          </p>
          <div className="grid gap-3">
            {[
              "Lose Weight",
              "Gain Weight",
              "Maintain Weight",
              "Build Muscle",
              "Improve Overall Health",
            ].map((goal) => (
              <button
                key={goal}
                onClick={() => setUserInfo({ ...userInfo, goal })}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  userInfo.goal === goal
                    ? "border-daiet-orange bg-orange-50 text-daiet-orange"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-medium">{goal}</span>
                  {userInfo.goal === goal && <Check className="w-5 h-5" />}
                </div>
              </button>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Activity Level",
      icon: Calendar,
      content: (
        <div className="space-y-4">
          <p className="text-gray-600 text-center mb-6">How active are you?</p>
          <div className="grid gap-3">
            {[
              { level: "Sedentary", description: "Little to no exercise" },
              {
                level: "Lightly Active",
                description: "Light exercise 1-3 days/week",
              },
              {
                level: "Moderately Active",
                description: "Moderate exercise 3-5 days/week",
              },
              {
                level: "Very Active",
                description: "Hard exercise 6-7 days/week",
              },
              {
                level: "Extremely Active",
                description: "Very hard exercise, physical job",
              },
            ].map(({ level, description }) => (
              <button
                key={level}
                onClick={() =>
                  setUserInfo({ ...userInfo, activityLevel: level })
                }
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  userInfo.activityLevel === level
                    ? "border-daiet-green bg-green-50 text-daiet-green"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{level}</div>
                    <div className="text-sm text-gray-500">{description}</div>
                  </div>
                  {userInfo.activityLevel === level && (
                    <Check className="w-5 h-5" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Explore Daiet Features",
      icon: BarChart,
      content: (
        <div className="space-y-6">
          <div className="grid gap-4">
            <div className="flex items-start space-x-4 p-4 bg-orange-50 rounded-lg">
              <div className="w-8 h-8 bg-daiet-orange rounded-full flex items-center justify-center">
                <Calendar className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Discover</h3>
                <p className="text-sm text-gray-600">
                  Find new recipes and meal ideas
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4 p-4 bg-green-50 rounded-lg">
              <div className="w-8 h-8 bg-daiet-green rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">AI Assistant</h3>
                <p className="text-sm text-gray-600">
                  Get personalized nutrition advice
                </p>
              </div>
            </div>
            <div className="flex items-start space-x-4 p-4 bg-blue-50 rounded-lg">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <BarChart className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Stats</h3>
                <p className="text-sm text-gray-600">
                  Track your progress with detailed analytics
                </p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "You're All Set!",
      icon: Check,
      content: (
        <div className="text-center space-y-4">
          <div className="w-24 h-24 mx-auto bg-gradient-to-r from-daiet-green to-daiet-orange rounded-full flex items-center justify-center">
            <Check className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">
            Welcome to Your Health Journey!
          </h2>
          <p className="text-gray-600">
            You&apos;re ready to start tracking your nutrition and achieving
            your health goals with Daiet.
          </p>
          <div className="bg-gradient-to-r from-daiet-orange/10 to-daiet-green/10 p-4 rounded-lg">
            <p className="text-sm text-gray-700">
              <strong>Tip:</strong> Start by logging your first meal and setting
              your daily water goal!
            </p>
          </div>
        </div>
      ),
    },
  ];

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const completeOnboarding = async () => {
    if (!userId) {
      setError("You must be logged in to complete onboarding");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Convert string values to appropriate types for Firebase
      const onboardingData: OnboardingData = {
        gender: userInfo.gender as "male" | "female" | "other",
        height: Number(userInfo.height),
        weight: Number(userInfo.weight),
        age: Number(userInfo.age),
        goal: mapGoalToFirebaseFormat(userInfo.goal),
        waterTarget: userInfo.waterTarget,
        activityLevel: mapActivityLevelToFirebaseFormat(userInfo.activityLevel),
      };

      // Save to Firebase
      await saveOnboardingData(userId, onboardingData);

      // Also save to localStorage for quick access
      localStorage.setItem("daiet_onboarding_completed", "true");
      localStorage.setItem("daiet_user_info", JSON.stringify(userInfo));

      // Navigate to dashboard
      router.push("/dashboard");
    } catch (err) {
      console.error("Error saving onboarding data:", err);
      setError("Failed to save your information. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Helper functions to map UI values to Firebase format
  const mapGoalToFirebaseFormat = (
    goal: string
  ): "lose_weight" | "gain_weight" | "maintain" => {
    switch (goal) {
      case "Lose Weight":
        return "lose_weight";
      case "Gain Weight":
        return "gain_weight";
      case "Build Muscle":
        return "gain_weight";
      default:
        return "maintain";
    }
  };

  const mapActivityLevelToFirebaseFormat = (
    level: string
  ): "low" | "moderate" | "high" => {
    switch (level) {
      case "Sedentary (little or no exercise)":
        return "low";
      case "Moderate (exercise 3-5 days/week)":
        return "moderate";
      default:
        return "high";
    }
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return (
          userInfo.name && userInfo.age && userInfo.weight && userInfo.height
        );
      case 2:
        return userInfo.goal;
      case 3:
        return userInfo.activityLevel;
      default:
        return true;
    }
  };

  // Get the current step's icon component
  const CurrentStepIcon = steps[currentStep].icon;

  return (
    <div className="min-h-screen bg-gradient-to-br from-daiet-cream via-white to-daiet-cream flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl animate-fade-in">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="text-2xl font-bold bg-gradient-to-r from-daiet-orange to-daiet-green bg-clip-text text-transparent">
              Daiet
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div
              className="bg-gradient-to-r from-daiet-orange to-daiet-green h-2 rounded-full transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            ></div>
          </div>
          {displayNameLoading ? (
            <Loader2 className="w-6 h-6 text-daiet-orange animate-spin mx-auto" />
          ) : (
            <div className="flex items-center justify-center space-x-2 mb-2">
              <CurrentStepIcon className="w-6 h-6 text-daiet-orange" />
              <CardTitle className="text-xl">
                {steps[currentStep].title}
              </CardTitle>
            </div>
          )}

          <p className="text-sm text-gray-500">
            Step {currentStep + 1} of {steps.length}
          </p>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="animate-scale-in">{steps[currentStep].content}</div>

          <div className="flex justify-between pt-6">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center space-x-2"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </Button>

            {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
            {currentStep === steps.length - 1 ? (
              <Button
                onClick={completeOnboarding}
                disabled={loading}
                className="bg-gradient-to-r from-daiet-orange to-daiet-green text-white hover:opacity-90 transition-opacity"
              >
                {loading ? "Saving..." : "Get Started!"}
              </Button>
            ) : (
              <Button
                onClick={nextStep}
                disabled={!canProceed()}
                className="flex items-center space-x-2 bg-gradient-to-r from-daiet-orange to-daiet-green text-white hover:opacity-90 transition-opacity"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default OnboardingPage;

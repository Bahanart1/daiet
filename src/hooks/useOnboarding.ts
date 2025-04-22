import { useState } from "react";
import { OnboardingData,saveOnboardingData } from "@/services/firestore/userService";
import { auth } from "@/lib/firebase";
export const useOnboarding = () => {
    const [formData, setFormData] = useState<Partial<OnboardingData>>({});
    const handleOnboarding = async () => {
        const user = auth.currentUser;
        if (user) {
            await saveOnboardingData(user.uid, formData as OnboardingData);
        }
    }
    return { formData, setFormData, handleOnboarding };
}
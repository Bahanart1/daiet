"use client";
import DashboardLayout from "@/components/DashboardLayout";
import { auth } from "@/lib/firebase";
import { User } from "firebase/auth";
import { useState } from "react";
import { useEffect } from "react";
import { logoutUser } from "@/services/firestore/userService";
import { useRouter } from "next/navigation";
export default function ProfilePage() {
  const router = useRouter();
  const user = auth.currentUser;
  const [userData, setUserData] = useState<User | null>(null);

  useEffect(() => {
    if (user) {
      setUserData(user);
    }
  }, [user]);

  return (
    <DashboardLayout>
      <div>Profile {userData?.displayName}</div>
      <div>
        <button onClick={() => logoutUser(router)}>Sign Out</button>
      </div>
    </DashboardLayout>
  );
}

import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/utils/jwt";
import { getFirestore } from "firebase-admin/firestore";
import { adminApp } from "@/lib/firebase-admin";

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('authToken')?.value;
    
    if (!token) {
      return NextResponse.json(
        { success: false, error: "Unauthorized access" },
        { status: 401 }
      );
    }

    const decodedToken = await verifyToken(token);
    if (!decodedToken) {
      return NextResponse.json(
        { success: false, error: "Invalid token" },
        { status: 401 }
      );
    }

    const adminDb = getFirestore(adminApp);
    const userDoc = await adminDb.collection("users").doc(decodedToken.userId).get();
    
    if (!userDoc.exists) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const userData = userDoc.data() || {};
    
    // Return user data including calorie goal if it exists
    return NextResponse.json({
      success: true,
      data: {
        email: userData.email,
        name: userData.name,
        onboardingCompleted: userData.onboardingCompleted,
        onboarding: userData.onboarding || null,
        calorieGoal: userData.calorieGoal || null,
      }
    });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: "Server error" + (error instanceof Error ? error.message : String(error)) 
      },
      { status: 500 }
    );
  }
}

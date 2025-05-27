import { auth } from "@/lib/firebase";
import { getIdToken } from "firebase/auth";
import Cookies from "js-cookie";
import { signOut } from "firebase/auth";

export const simulateExpiredToken = async () => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("Kullanıcı girişi yapılmamış");
    }
    const token = await getIdToken(user);
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    const payload = JSON.parse(jsonPayload);
    
    payload.exp = Math.floor(Date.now() / 1000) - 3600;
    
    const newPayload = btoa(JSON.stringify(payload));
        const newToken = `${token.split('.')[0]}.${newPayload}.${token.split('.')[2]}`;
        Cookies.set("authToken", newToken, {
      expires: 1,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });
    await signOut(auth);
    window.location.href = "/session-expired";

    return true;
  } catch (error) {
    console.error("Token simülasyonu hatası:", error);
    return false;
  }
};

export const restoreValidToken = async () => {
  try {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("Kullanıcı girişi yapılmamış");
    }

    // Yeni bir token al
    const token = await getIdToken(user);
    
    // Cookie'yi güncelle
    Cookies.set("authToken", token, {
      expires: 1,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax"
    });

    return true;
  } catch (error) {
    console.error("Token geri yükleme hatası:", error);
    return false;
  }
}; 
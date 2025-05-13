"use client";
import { useState } from "react";
import {
  loginWithGoogle,
  registerUser,
} from "@/services/firestore/userService";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { FirebaseError } from "firebase/app";

export default function SignUpPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    displayName: "",
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!form.displayName.trim()) {
      newErrors.displayName = "Name field cannot be empty";
    }

    if (!form.email.trim()) {
      newErrors.email = "Email field cannot be empty";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!form.password) {
      newErrors.password = "Password field cannot be empty";
    } else if (form.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      Object.entries(errors).forEach(([field, message]) => {
        toast.error(message, {
          description: `Please correct the ${
            field === "displayName"
              ? "name"
              : field === "email"
              ? "email"
              : "password"
          } field.`,
        });
      });
      return;
    }

    setLoading(true);
    try {
      const result = await registerUser(
        form.email,
        form.password,
        form.displayName
      );

      if (result.success) {
        setSuccess(true);
        toast.success("Registration successful!", {
          description: `${form.displayName}, welcome to Daiet! Please verify your email address.`,
        });
        router.push("/login");
        setForm({ email: "", password: "", displayName: "" });
      } else {
        let errorDescription = "";
        switch (result.error) {
          case "This email is already registered":
            errorDescription =
              "This email is already registered. Please sign in or use a different email.";
            break;
          case "Invalid email address":
            errorDescription = "Please enter a valid email address.";
            break;
          case "Password is too weak":
            errorDescription =
              "Please choose a stronger password (at least 6 characters).";
            break;
          default:
            errorDescription = "An error occurred. Please try again.";
        }

        toast.error("Registration failed", {
          description: errorDescription,
        });
      }
    } catch (err: unknown) {
      let errorMessage = "An error occurred";
      let errorDescription =
        "Please try again later or use a different email address.";

      if (err instanceof FirebaseError && err.code) {
        switch (err.code) {
          case "auth/email-already-in-use":
            errorMessage = "Email already in use";
            errorDescription =
              "This email is already registered. Please sign in or use a different email.";
            break;
          case "auth/invalid-email":
            errorMessage = "Invalid email";
            errorDescription = "Please enter a valid email address.";
            break;
          case "auth/operation-not-allowed":
            errorMessage = "Operation not allowed";
            errorDescription =
              "Email/password accounts are not enabled. Please contact support.";
            break;
          case "auth/weak-password":
            errorMessage = "Weak password";
            errorDescription =
              "Please choose a stronger password (at least 6 characters).";
            break;
          case "auth/network-request-failed":
            errorMessage = "Network error";
            errorDescription =
              "Please check your internet connection and try again.";
            break;
          case "auth/too-many-requests":
            errorMessage = "Too many attempts";
            errorDescription =
              "Too many failed attempts. Please try again later.";
            break;
          case "auth/user-disabled":
            errorMessage = "Account disabled";
            errorDescription =
              "This account has been disabled. Please contact support.";
            break;
          case "auth/user-not-found":
            errorMessage = "User not found";
            errorDescription =
              "No account found with this email. Please sign up first.";
            break;
          case "auth/wrong-password":
            errorMessage = "Wrong password";
            errorDescription =
              "The password you entered is incorrect. Please try again.";
            break;
          case "auth/popup-closed-by-user":
            errorMessage = "Sign in cancelled";
            errorDescription =
              "The sign-in popup was closed before completing the process.";
            break;
          case "auth/popup-blocked":
            errorMessage = "Popup blocked";
            errorDescription =
              "The sign-in popup was blocked by your browser. Please allow popups and try again.";
            break;
          case "auth/cancelled-popup-request":
            errorMessage = "Sign in cancelled";
            errorDescription = "The sign-in process was cancelled.";
            break;
          case "auth/account-exists-with-different-credential":
            errorMessage = "Account exists";
            errorDescription =
              "An account already exists with the same email address but different sign-in credentials.";
            break;
        }
      }

      toast.error(errorMessage, {
        description: errorDescription,
      });
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    try {
      const result = await loginWithGoogle();
      if (result.success && result.user?.displayName) {
        toast.success("Welcome!", {
          description: `${result.user.displayName}, you have successfully registered with Daiet!`,
        });
        router.push("/dashboard");
      } else {
        toast.error("Google registration failed", {
          description: "Please try again or register with email.",
        });
      }
    } catch (error: unknown) {
      let errorMessage = "Google registration failed";
      let errorDescription = "Please try again or register with email.";

      if (error instanceof FirebaseError && error.code) {
        switch (error.code) {
          case "auth/popup-closed-by-user":
            errorMessage = "Sign in cancelled";
            errorDescription =
              "The sign-in popup was closed before completing the process.";
            break;
          case "auth/popup-blocked":
            errorMessage = "Popup blocked";
            errorDescription =
              "The sign-in popup was blocked by your browser. Please allow popups and try again.";
            break;
          case "auth/cancelled-popup-request":
            errorMessage = "Sign in cancelled";
            errorDescription = "The sign-in process was cancelled.";
            break;
          case "auth/account-exists-with-different-credential":
            errorMessage = "Account exists";
            errorDescription =
              "An account already exists with the same email address but different sign-in credentials.";
            break;
          case "auth/network-request-failed":
            errorMessage = "Network error";
            errorDescription =
              "Please check your internet connection and try again.";
            break;
          case "auth/operation-not-allowed":
            errorMessage = "Operation not allowed";
            errorDescription =
              "Google sign-in is not enabled. Please contact support.";
            break;
        }
      }

      toast.error(errorMessage, {
        description: errorDescription,
      });
    }
  };

  const phrases = ["Track smart.", "Eat better.", "Live fully."];

  return (
    <motion.div
      className="bg-daiet-cream grid grid-cols-1 lg:grid-cols-2 gap-4 items-center justify-center px-4"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="flex flex-col justify-center items-center gap-1 lg:mb-12">
        <Image
          src="/logo-notext.webp"
          className="w-24 h-24 object-cover"
          alt="Sign Up"
          width={1000}
          height={1000}
        />
        {phrases.map((phrase, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.5 }}
            className={`text-center text-xl md:text-3xl font-semibold ${
              i === 2 ? "text-daiet-orange" : "text-daiet-dark"
            }`}
          >
            {phrase}
          </motion.p>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="p-6 w-full max-w-md space-y-4">
        <div className="space-y-2">
          <input
            type="text"
            name="displayName"
            placeholder="Name"
            value={form.displayName}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md ${
              errors.displayName ? "border-red-500" : ""
            }`}
          />
          {errors.displayName && (
            <p className="text-red-500 text-sm">{errors.displayName}</p>
          )}
        </div>

        <div className="space-y-2">
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md ${
              errors.email ? "border-red-500" : ""
            }`}
          />
          {errors.email && (
            <p className="text-red-500 text-sm">{errors.email}</p>
          )}
        </div>

        <div className="space-y-2">
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className={`w-full px-4 py-2 border rounded-md ${
              errors.password ? "border-red-500" : ""
            }`}
          />
          {errors.password && (
            <p className="text-red-500 text-sm">{errors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`bg-daiet-orange text-white w-full py-2 rounded-md hover:bg-daiet-green transition cursor-pointer ${
            loading
              ? "opacity-50 cursor-not-allowed flex items-center justify-center"
              : ""
          }`}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin h-6 w-6" />
            </>
          ) : (
            "Sign Up"
          )}
        </button>
        <button
          type="button"
          onClick={handleGoogleSignUp}
          className={`bg-blue-500 text-white w-full py-2 rounded-md hover:bg-blue-600 transition cursor-pointer ${
            loading
              ? "opacity-50 cursor-not-allowed flex items-center justify-center"
              : ""
          }`}
        >
          Sign Up with Google
        </button>
        <Link
          href="/login"
          className="text-center flex justify-center text-sm text-gray-500"
        >
          Already have an account? Sign In
        </Link>
      </form>
    </motion.div>
  );
}

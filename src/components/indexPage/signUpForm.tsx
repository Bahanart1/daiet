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
export default function SignUpPage() {
  const [form, setForm] = useState({
    email: "",
    password: "",
    displayName: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await registerUser(
        form.email,
        form.password,
        form.displayName
      );
      if (result.success) {
        toast.success(
          "Sign up successful! Please check your email to verify your account."
        );
        router.push("/login");
        setForm({ email: "", password: "", displayName: "" });
      } else {
        setError(result.error || "Something went wrong. Try again.");
        toast.error(result.error || "Something went wrong. Try again.");
      }
    } catch (err) {
      setError("An error occurred.");
      toast.error("An error occurred. Please try again.");
      console.log(err);
    } finally {
      setLoading(false);
    }
  };
  const phrases = ["Track smart.", "Eat better.", "Live fully."];

  return (
    <motion.div
      className=" bg-daiet-cream grid grid-cols-1 lg:grid-cols-2 gap-4 items-center justify-center px-4"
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
          priority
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
        <input
          type="text"
          name="displayName"
          placeholder="Name"
          value={form.displayName}
          onChange={handleChange}
          required
          className={`w-full px-4 py-2 border rounded-md ${
            error ? "border-red-500" : ""
          }`}
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className={`w-full px-4 py-2 border rounded-md ${
            error ? "border-red-500" : ""
          }`}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          className={`w-full px-4 py-2 border rounded-md ${
            error ? "border-red-500" : ""
          }`}
        />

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
          onClick={async () => {
            setLoading(true);
            try {
              const result = await loginWithGoogle();
              if (result.success && result.user?.displayName) {
                toast.success("Welcome " + result.user.displayName);
                
                // Check if onboarding is needed
                if (result.user.onboardingCompleted === false) {
                  // Redirect to onboarding page
                  router.push('/onboarding');
                } else {
                  // Redirect to dashboard if onboarding is completed
                  router.push('/dashboard');
                }
              } else {
                toast.error(result.error || "Login failed");
              }
            } catch (error) {
              console.error("Google login error:", error);
              toast.error("An error occurred during Google login");
            } finally {
              setLoading(false);
            }
          }}
          className={`bg-blue-500 text-white w-full py-2 rounded-md hover:bg-blue-600 transition cursor-pointer ${
            loading
              ? "opacity-50 cursor-not-allowed flex items-center justify-center"
              : ""
          }`}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin h-6 w-6" />
            </>
          ) : (
            "Sign up with Google"
          )}
        </button>
        <Link
          href="/login"
          className="text-center flex justify-center text-sm text-gray-500"
        >
          Already have an account? Log In
        </Link>
      </form>
    </motion.div>
  );
}

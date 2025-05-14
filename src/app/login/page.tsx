"use client";
import { useState } from "react";
import { loginUser, loginWithGoogle } from "@/services/firestore/userService";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { ErrorService } from "@/services/errorService";

export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await loginUser(form.email, form.password);
      if (result.success) {
        toast.success(
          "Log In Success. Welcome back " + result.user?.displayName
        );
        if (result.user?.onboardingCompleted) {
          router.push("/dashboard");
        } else {
          router.push("/onboarding");
        }
      } else {
        toast.error(result.error || "Something went wrong. Try again.");
      }
    } catch (error) {
      const errorMessage = ErrorService.handleError(error, "Login");
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const result = await loginWithGoogle();
      if (result.success && result.user?.displayName) {
        toast.success("Welcome " + result.user.displayName);
        router.push("/dashboard");
      } else {
        toast.error(result.error || "Google login failed");
      }
    } catch (error) {
      const errorMessage = ErrorService.handleError(error, "Google Login");
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const phrases = ["Welcome Back!", "Stay on track."];
  return (
    <div className="min-h-screen bg-daiet-cream flex flex-col lg:flex-row gap-2 items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col justify-center items-center gap-2 lg:mb-12 lg:mx-32"
      >
        <Image
          src="/logo-notext.webp"
          alt="Logo"
          width={100}
          height={100}
          priority
          className="w-24 h-24 object-cover"
        />
        {phrases.map((phrase, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.4, duration: 0.4 }}
            className={`text-xl md:text-2xl lg:text-3xl text-center font-bold text-daiet-dark ${
              i === 1 ? "text-daiet-orange" : ""
            }`}
          >
            {phrase}
          </motion.p>
        ))}
      </motion.div>
      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        onSubmit={handleSubmit}
        className="p-6 w-full max-w-md space-y-4"
      >
        <input
          type="email"
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border rounded-md"
        />
        <input
          type="password"
          name="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          className="w-full px-4 py-2 border rounded-md"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-daiet-orange text-white w-full py-2 rounded-md hover:bg-daiet-green transition cursor-pointer flex items-center justify-center"
        >
          {loading ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
            </>
          ) : (
            "Log In"
          )}
        </button>
        <button
          onClick={handleGoogleLogin}
          className={`bg-blue-500 text-white w-full py-2 rounded-md hover:bg-blue-600 transition cursor-pointer ${
            loading
              ? "opacity-50 cursor-not-allowed flex items-center justify-center"
              : ""
          }`}
        >
          Log In with Google
        </button>
        <Link
          href="/signup"
          className="flex justify-center text-sm text-gray-500"
        >
          Don&apos;t have an account? Sign up
        </Link>
      </motion.form>
    </div>
  );
}

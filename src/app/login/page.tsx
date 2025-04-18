"use client";
import { useState } from "react";
import { loginUser } from "@/services/firestore/userService";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion } from "framer-motion";
export default function LoginPage() {
  const [form, setForm] = useState({ email: "", password: "" });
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
    const result = await loginUser(form.email, form.password);
    if (result.success) {
      router.push("/dashboard"); // veya istediğin başka bir route
    } else {
      setError(result.error || "Giriş başarısız.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-daiet-cream flex flex-col gap-12 items-center justify-center px-4">
      <motion.form
        onSubmit={handleSubmit}
        className="p-6 w-full max-w-md space-y-4"
      >
        <h2 className="text-3xl text-center font-bold text-daiet-dark">
          Log In
        </h2>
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
          className="bg-daiet-orange text-white w-full py-2 rounded-md hover:bg-daiet-green transition cursor-pointer"
        >
          {loading ? "Logging in..." : "Log In"}
        </button>
        {error && <p className="text-red-500 text-sm">{error}</p>}
      </motion.form>
      <Link href="/signup">Don&apos;t have an account? Sign up</Link>
    </div>
  );
}

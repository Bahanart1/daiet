"use client";
import { useState } from "react";
import { registerUser } from "@/services/firestore/userService";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
export default function SignUpPage() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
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
      const result = await registerUser(form.email, form.password);
      if (result.success) {
        setSuccess(true);
        console.log("Sign up successful. Please log in." + result.success);
        toast.success("Sign up successful. Please log in.");
        router.push("/login");
        setForm({ email: "", password: "" });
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

  return (
    <div className="min-h-screen bg-daiet-cream flex flex-col gap-12 items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md space-y-4"
      >
        <h2 className="text-2xl font-bold text-daiet-dark">Sign Up</h2>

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
      </form>
      <Link href="/login">Already have an account? Log in</Link>
    </div>
  );
}

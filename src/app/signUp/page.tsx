"use client";
import SignUpForm from "@/components/indexPage/signUpForm";
import ClientOnly from "@/components/ClientOnly";
export default function SignUpPage() {
  return (
    <ClientOnly>
      <div className="flex justify-center items-center h-screen">
        <SignUpForm />
      </div>
    </ClientOnly>
  );
}

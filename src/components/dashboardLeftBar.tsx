import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { auth } from "@/lib/firestore";
import { onAuthStateChanged } from "firebase/auth";
export default function DashboardLeftBar() {
  const [userName, setUserName] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        setUserName(user.displayName || "User");
      }
    });
    return () => unsubscribe();
  }, []);

  return (
    <section className="full space-y-6 overflow-y-auto p-12 flex flex-col gap-6">
      <h2 className="text-xl font-semibold mb-2">
        Good evening,{" "}
        <span className="italic text-daiet-orange">{userName}</span>
      </h2>
      <div className="bg-white rounded-xl shadow-md p-4 text-center">
        <p className="font-semibold text-lg mb-2 text-daiet-orange">Welcome</p>
        <Link href="#" className="text-daiet-green underline text-sm">
          Manage history
        </Link>
      </div>

      <div className="grid lg:grid-cols-4 md:grid-cols-2 grid-cols-1 gap-4">
        {[
          { img: "/second-4.webp", text: "Relationship advice" },
          { img: "/second-5.webp", text: "Stop insomnia in its tracks" },
          {
            img: "/second-6.webp",
            text: "You CAN stop procrastinating",
            span: 2,
          },
          {
            span: 2,
            img: "/second-7.webp",
            text: "Health and wellness trends of 2024",
          },
          { img: "/second-5.webp", text: "Stop insomnia in its tracks" },
          { img: "/second-5.webp", text: "Stop insomnia in its tracks" },
        ].map((item, idx) => (
          <div
            key={idx}
            className={`relative rounded-xl overflow-hidden shadow transition-all duration-300 hover:scale-[1.02] hover:shadow-lg ${
              item.span === 2 ? "md:col-span-2 col-span-1" : ""
            }`}
          >
            <Image
              width={1024}
              height={1024}
              alt={item.text}
              src={item.img}
              className="w-full h-40 object-cover block transition-transform duration-500 ease-in-out hover:scale-105"
            />
            <div className="absolute bottom-0 left-0 w-full bg-black/40 px-4 py-2 z-10">
              <p className="text-white text-center text-sm font-semibold italic drop-shadow">
                {item.text}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

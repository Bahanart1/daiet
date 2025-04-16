import { motion } from "framer-motion";
import {
  ChevronLeft,
  Droplet,
  Smile,
  Brain,
  Calendar,
  BookOpen,
  Bell,
  BarChart2,
} from "lucide-react";
import Image from "next/image";
import { useDelayedVisibility } from "@/hooks/useVisibility";

export default function IntroPage({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}) {
  const isVisible = useDelayedVisibility(300);
  const cards = [
    {
      label: "Track your mood",
      img: "/second-1.webp",
      badge: <Smile className="w-5 h-5 text-yellow-500" />,
      style: "top-18 left-8",
    },
    {
      label: "Stay hydrated",
      img: "/second-2.webp",
      badge: <Droplet className="w-5 h-5 text-blue-300" />,
      style: "top-5 left-[30%]",
    },
    {
      label: "Let AI guide your plate",
      img: "/second-3.webp",
      badge: <Brain className="w-5 h-5 text-green-300" />,
      style: "top-0 right-10",
    },
    {
      label: "Plan your meals",
      img: "/second-4.webp",
      badge: <Calendar className="w-5 h-5 text-red-300" />,
      style: "top-[36%] right-2",
    },
    {
      label: "Journal your health",
      img: "/second-5.webp",
      badge: <BookOpen className="w-5 h-5 text-purple-300" />,
      style: "bottom-0 right-34",
    },
    {
      label: "Feel supported",
      img: "/second-6.webp",
      badge: <Bell className="w-5 h-5 text-pink-300" />,
      style: "bottom-15 left-[26%]",
    },
    {
      label: "See your progress",
      img: "/second-7.webp",
      badge: <BarChart2 className="w-5 h-5 text-orange-300" />,
      style: "bottom-40 left-8",
    },
  ];
  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-daiet-cream">
      <motion.button
        onClick={onBack}
        className="fixed top-[50%] left-4 bg-daiet-orange text-white px-4 py-2 rounded-md"
        initial={{ opacity: 0, y: 20 }}
        animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        <ChevronLeft className="w-6 h-6" />
      </motion.button>
      <div className="relative w-6xl h-[70%] bg-[#fdf5ec] overflow-hidden">
        {cards.map((card, i) => (
          <motion.div
            key={i}
            className={`absolute ${card.style} flex flex-col items-center  px-24 py-4`}
            initial={{
              opacity: 0,
              y: i % 2 === 0 ? 50 : -50,
              scale: 0.8,
            }}
            animate={
              isVisible
                ? {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                  }
                : {
                    opacity: 0,
                    y: i % 2 === 0 ? 50 : -50,
                    scale: 0.8,
                  }
            }
            transition={{
              duration: 0.6,
              delay: i * 0.1,
              ease: [0.2, 0.65, 0.3, 0.9],
            }}
          >
            <Image
              src={card.img}
              alt={card.label}
              width={500}
              height={500}
              className="w-46 h-full rounded-xl object-cover shadow-md hover:scale-105 transition-all duration-300"
            />
            <span
              className={`mt-1 text-sm flex gap-2 bg-white/90 px-4 py-2 relative top-[-25] rounded-full shadow-lg text-gray-700 ${
                i % 2 === 0 ? "left-[-100]" : "right-[-100]"
              }
              ${i % 3 === 1 ? "top-[-200]" : ""}`}
            >
              {card.badge} {card.label}
            </span>
          </motion.div>
        ))}
        <div className="absolute top-[45%] left-[50%] -translate-x-1/2 -translate-y-1/2 text-center">
          <h1 className="text-6xl font-serif text-daiet-dark">
            Not Diet <br /> it&apos;s{" "}
            <span className="text-daiet-orange">DAIET</span>
          </h1>
        </div>
      </div>
      <motion.button
        className="bg-daiet-green hover:bg-daiet-orange transition-colors duration-300 mx-auto block text-white px-10 py-3 rounded-full cursor-pointer font-bold text-xl"
        onClick={onNext}
        initial={{ opacity: 0, y: 20 }}
        animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        Next
      </motion.button>
    </div>
  );
}

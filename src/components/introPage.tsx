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
      badge: (
        <Smile className="w-3 h-3 md:w-4 md:h-4 lg:w-6 lg:h-6  text-yellow-500" />
      ),
      style: "top-18 left-8",
    },
    {
      label: "Stay hydrated",
      img: "/second-2.webp",
      badge: (
        <Droplet className="w-3 h-3 md:w-4 md:h-4 lg:w-6 lg:h-6  text-blue-300" />
      ),
      style: "top-0 left-[30%]",
    },
    {
      label: "Let AI guide your plate",
      img: "/second-3.webp",
      badge: (
        <Brain className="w-3 h-3 md:w-4 md:h-4 lg:w-6 lg:h-6  text-green-300" />
      ),
      style: "top-[-30] right-10",
    },
    {
      label: "Plan your meals",
      img: "/second-4.webp",
      badge: (
        <Calendar className="w-3 h-3 md:w-4 md:h-4 lg:w-6 lg:h-6  text-red-300" />
      ),
      style: "top-[33%] right-2",
    },
    {
      label: "Journal your health",
      img: "/second-5.webp",
      badge: (
        <BookOpen className="w-3 h-3 md:w-4 md:h-4 lg:w-6 lg:h-6  text-purple-300" />
      ),
      style: "bottom-[-50] right-34",
    },
    {
      label: "Feel supported",
      img: "/second-6.webp",
      badge: (
        <Bell className="w-3 h-3 md:w-4 md:h-4 lg:w-6 lg:h-6  text-pink-300" />
      ),
      style: "bottom-5 left-[26%]",
    },
    {
      label: "See your progress",
      img: "/second-7.webp",
      badge: (
        <BarChart2 className="w-3 h-3 md:w-4 md:h-4 lg:w-6 lg:h-6  text-orange-300" />
      ),
      style: "bottom-10 left-8",
    },
  ];
  return (
    <div className="w-full h-full  flex flex-col items-center justify-center bg-daiet-cream">
      <div className="md:relative  md:mt-0 w-full md:w-3xl xl:w-7xl h-[70%] bg-daiet-cream overflow-hidden">
        <div className="2xl:hidden hidden md:grid grid-cols-3 gap-4 xl:py-12">
          {cards.map((card, i) => (
            <motion.div
              key={i}
              className={`flex flex-col items-center ${i < 3 ? "" : "hidden"}`}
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
                priority
                className="w-24 md:w-38 h-full rounded-xl object-cover shadow-md hover:scale-105 transition-all duration-300"
              />
              <div>
                <span className="mt-1 text-sm flex items-center justify-center gap-2 bg-white/90 px-4 py-2 relative top-[-25] rounded-full shadow-lg text-gray-700">
                  {card.badge} {card.label}
                </span>
              </div>
            </motion.div>
          ))}
          <div className="col-span-3 py-6">
            <div className=" text-center">
              <h1 className="text-4xl  2xl:mt-0 2xl:text-6xl font-serif text-daiet-dark">
                Not Diet <br /> it&apos;s{" "}
                <span className="text-daiet-orange">DAIET</span>
              </h1>
            </div>
          </div>
          {cards.map((card, i) => (
            <motion.div
              key={i}
              className={`flex flex-col items-center ${i > 3 ? "" : "hidden"}`}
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
                priority
                className="w-24 md:w-38 h-full rounded-xl object-cover shadow-md hover:scale-105 transition-all duration-300"
              />
              <div>
                <span className="mt-1 text-sm flex items-center justify-center gap-2 bg-white/90 px-4 py-2 relative top-[-25] rounded-full shadow-lg text-gray-700">
                  {card.badge} {card.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="md:hidden grid grid-cols-2 md:grid-cols-3  xl:gap-12 px-6  mt-16">
          {cards.map((card, i) => (
            <motion.div
              key={i}
              className={`flex flex-col mt-5 items-center ${
                i > 5 ? "hidden" : ""
              } ${i % 2 === 1 ? "mt-5" : "mb-5"}}`}
              initial={{
                opacity: 0,
                y: 50,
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
                      y: 50,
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
                priority
                className="w-24 md:w-38 h-full rounded-xl object-cover shadow-md hover:scale-105 transition-all duration-300"
              />
              <div>
                <span className="mt-1 text-[8px] flex items-center justify-center gap-2 bg-white/90 px-4 py-2 relative top-[-25] rounded-full shadow-lg text-gray-700">
                  {card.badge} {card.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="hidden 2xl:block">
          {cards.map((card, i) => (
            <motion.div
              key={i}
              className={`absolute ${card.style} flex flex-col items-center px-24 py-4`}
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
                priority
                className="w-46 h-full rounded-xl object-cover shadow-md hover:scale-105 transition-all duration-300"
              />
              <div>
                <span
                  className={`mt-1 text-sm flex gap-2 bg-white/90 px-4 py-2 relative top-[-25] rounded-full shadow-lg text-gray-700 ${
                    i % 2 === 0 ? "left-[-100]" : "right-[-100]"
                  }
                ${i % 3 === 1 ? "top-[-200]" : ""}`}
                >
                  {card.badge} {card.label}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
        <div className="md:hidden 2xl:block absolute top-[10%] md:top-[45%] left-[50%] -translate-x-1/2 -translate-y-1/2 text-center">
          <h1 className="text-4xl mt-10 2xl:mt-0 2xl:text-6xl font-serif text-daiet-dark">
            Not Diet <br /> it&apos;s{" "}
            <span className="text-daiet-orange">DAIET</span>
          </h1>
        </div>
      </div>
      <div className="flex gap-4">
        <motion.button
          onClick={onBack}
          className="bg-daiet-orange hover:bg-daiet-orange/70 transition-colors duration-300 mt-10 mx-auto block text-white px-5 py-3 rounded-full cursor-pointer font-bold text-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          <ChevronLeft className="w-6 h-6" />
        </motion.button>
        <motion.button
          className="bg-daiet-green hover:bg-daiet-orange transition-colors duration-300 mt-10 mx-auto block text-white md:px-10 px-7 md:py-3 py-2 rounded-full cursor-pointer font-bold md:text-xl text-lg"
          onClick={onNext}
          initial={{ opacity: 0, y: 20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        >
          Next
        </motion.button>
      </div>
    </div>
  );
}

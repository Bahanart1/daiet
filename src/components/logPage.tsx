import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useDelayedVisibility } from "@/hooks/useVisibility";
import Link from "next/link";
export default function LogPage({ onBack }: { onBack: () => void }) {
  const isVisible = useDelayedVisibility(300);

  return (
    <div className="w-full h-full flex flex-col items-center justify-center text-center bg-daiet-cream">
      <div className="w-full h-full flex flex-col items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-2 max-w-3xl">
          <h1 className="text-2xl md:text-5xl text-daiet-dark font-serif">
            Start eating <span className="italic">smarter</span> with{" "}
            <span className="font-bold text-daiet-orange">Daiet</span>
          </h1>
          <h3 className="text-daiet-dark md:text-xl text-md px-5 mt-5 text-center">
            With every tap, our AI understands your nutrition needs better.
          </h3>
        </div>
        <div className="mt-20 flex flex-col gap-4 px-10">
          <Link href="/login">
            <button className="bg-daiet-orange text-daiet-cream px-18 py-4 rounded-full md:text-xl text-md font-bold cursor-pointer hover:bg-daiet-orange/60 hover:text-daiet-cream transition-colors duration-300">
              Get started
            </button>
          </Link>
          <Link href="/signup">
            <button className="bg-transparent border border-daiet-orange text-daiet-orange px-12 py-4 rounded-full md:text-xl text-md font-bold cursor-pointer hover:bg-daiet-orange/30 hover:text-daiet-orange transition-colors duration-300">
              Create account
            </button>
          </Link>
        </div>
        <div className="flex justify-center gap-4">
          <motion.button
            onClick={onBack}
            className="bg-daiet-orange hover:bg-daiet-orange/70 transition-colors duration-300 mx-auto block text-white mt-24 px-5 py-3 rounded-full cursor-pointer font-bold text-xl"
            initial={{ opacity: 0, y: 20 }}
            animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <ChevronLeft className="w-6 h-6" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}

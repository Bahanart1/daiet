import { motion } from "framer-motion";
import { ChevronLeft } from "lucide-react";
import { useDelayedVisibility } from "@/hooks/useVisibility";
export default function LogPage({ onBack }: { onBack: () => void }) {
  const isVisible = useDelayedVisibility(300);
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
      <div className="w-full h-full flex flex-col items-center justify-center">
        <div className="flex flex-col items-center justify-center gap-2 max-w-3xl">
          <h1 className="text-5xl text-daiet-dark font-serif">
            Start eating <span className="italic">smarter</span> with{" "}
            <span className="font-bold text-daiet-orange">Daiet</span>
          </h1>
          <h3 className="text-daiet-dark text-xl mt-5 text-center">
            With every tap, our AI understands your nutrition needs better.
          </h3>
        </div>
        <div className="mt-20 flex flex-col gap-4">
          <button className="bg-daiet-orange text-daiet-cream w-sm py-4 rounded-full text-xl font-bold cursor-pointer hover:bg-daiet-orange/60 hover:text-daiet-cream transition-colors duration-300">
            Get started
          </button>
          <button className="bg-transparent border border-daiet-orange text-daiet-orange w-sm py-4 rounded-full text-xl font-bold cursor-pointer hover:bg-daiet-orange/30 hover:text-daiet-orange transition-colors duration-300">
            Create account
          </button>
        </div>
      </div>
    </div>
  );
}

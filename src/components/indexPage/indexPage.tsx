import { motion } from "framer-motion";
import Image from "next/image";
import { useDelayedVisibility } from "@/hooks/useVisibility";
export default function IndexPage({ onNext }: { onNext: () => void }) {
  const isVisible = useDelayedVisibility(300);
  return (
    <div className="min-h-screen bg-daiet-cream p-8 flex flex-col font-serif">
      <div className="max-w-lg lg:max-w-2xl xl:max-w-3xl mx-auto xl:mt-24 my-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: -20 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-left"
        >
          <h1 className="text-4xl sm:text-5xl md:text-5xl xl:text-7xl font-playfair text-daiet-dark">
            We&apos;re
          </h1>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="grid grid-cols-2 md:grid-cols-2"
        >
          <div className="relative">
            <Image
              src="/logo-notext.webp"
              alt="DAIET App Interface"
              width={1024}
              height={1024}
              priority
              className="rounded-2xl  aspect-[3/2] object-cover"
            />
          </div>
          <div className="flex items-center">
            <h2 className="text-5xl sm:text-6xl md:text-8xl xl:text-[150px] text-daiet-orange">
              Daiet
            </h2>
          </div>
        </motion.div>
        <div className="grid grid-cols-2 md:grid-cols-2 gap-8 items-center">
          <motion.div
            className="text-right"
            initial={{ opacity: 0, x: 20 }}
            animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <div className="flex xl:flex-col gap-2 text-center justify-center md:text-right">
              <h3 className="text-xl sm:text-3xl md:text-5xl xl:text-6xl text-daiet-dark">
                Your
              </h3>
              <h3 className="text-xl sm:text-3xl md:text-5xl xl:text-6xl italic text-daiet-dark sm:mr-5">
                personal
              </h3>
            </div>
            <h3 className="text-2xl sm:text-4xl md:text-5xl xl:text-6xl mt-1 md:mt-2 font-sans text-center md:text-right font-bold text-daiet-orange">
              Daiet App.
            </h3>
            <h5 className="text-xs sm:text-base md:text-lg xl:text-xl text-daiet-dark text-center md:text-right">
              AI-powered daily companion
            </h5>
          </motion.div>

          <motion.div
            className="relative"
            initial={{ opacity: 0, x: -20 }}
            animate={isVisible ? { opacity: 1, x: 0 } : { opacity: 0, x: -20 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <Image
              src="/index-2.webp"
              alt="Person using DAIET"
              width={600}
              height={400}
              className="rounded-2xl shadow-lg"
            />
          </motion.div>
        </div>
        <motion.button
          className="bg-daiet-green hover:bg-daiet-orange transition-colors duration-300 mx-auto block mt-20 md:mt- text-white px-6 sm:px-8 md:px-10 py-2 sm:py-3 rounded-full cursor-pointer font-bold text-base sm:text-lg md:text-xl font-sans"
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

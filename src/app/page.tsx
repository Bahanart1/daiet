"use client";
import IndexPage from "@/components/indexPage/indexPage";
import IntroPage from "@/components/indexPage/introPage";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import LogPage from "@/components/indexPage/logPage";
import { app } from "@/lib/firebase";

export default function Home() {
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState(0);
  const [isFirstLoad, setIsFirstLoad] = useState(true);
  useEffect(() => {
    setIsFirstLoad(false);
  }, []);

  const handleNext = () => {
    if (page === 0) {
      setDirection(1);
      setPage(1);
    } else if (page === 1) {
      setDirection(1);
      setPage(2);
    }
  };

  const handleBack = () => {
    if (page === 1) {
      setDirection(-1);
      setPage(0);
    } else if (page === 2) {
      setDirection(-1);
      setPage(1);
    }
  };

  const pages = [
    <IndexPage key="index" onNext={handleNext} />,
    <IntroPage key="intro" onBack={handleBack} onNext={handleNext} />,
    <LogPage key="log" onBack={handleBack} />,
  ];

  const variants = {
    enter: (direction: number) => ({
      x: direction > 0 ? "100%" : "-100%",
    }),
    center: {
      x: 0,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? "-100%" : "100%",
    }),
  };

  console.log("🔥 Firebase connected:", app.name);
  return (
    <div className="w-screen h-screen overflow-hidden relative bg-black text-white">
      <AnimatePresence mode="sync" custom={direction}>
        <motion.div
          key={page}
          custom={direction}
          variants={variants}
          initial={isFirstLoad ? false : "enter"}
          animate="center"
          exit="exit"
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="absolute top-0 left-0 w-full h-full"
        >
          {pages[page]}
        </motion.div>
      </AnimatePresence>
      {/* <motion.div
        className="fixed bottom-8 left-1/2 transform -translate-x-1/2 lg:flex space-x-4 z-10 hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      >
        {pages.map((_, index) => (
          <motion.button
            key={index}
            onClick={() => {
              setDirection(index > page ? 1 : -1);
              setPage(index);
            }}
            className={`w-3 h-3 rounded-full transition-colors duration-800 ${
              page === index ? "bg-daiet-green" : "bg-daiet-green/40"
            }`}
            aria-label={`Go to page ${index + 1}`}
          />
        ))}
      </motion.div> */}
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-daiet-cream flex flex-col items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <Image
          src="/logo-notext.webp"
          alt="Daiet Logo"
          width={120}
          height={120}
          className="mx-auto mb-8"
        />
        <h1 className="text-6xl font-bold text-daiet-dark mb-4">404</h1>
        <h2 className="text-2xl text-daiet-orange mb-6">Page Not Found</h2>
        <p className="text-gray-600 mb-8 max-w-md mx-auto">
          Oops! The page you&apos;re looking for doesn&apos;t exist or has been
          moved.
        </p>
        <Link href="/">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="bg-daiet-orange text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-daiet-green transition-colors duration-300"
          >
            Return Home
          </motion.button>
        </Link>
      </motion.div>
    </div>
  );
}

"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

export default function DashboardSideBar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  const menuItems = [
    {
      href: "/dashboard",
      alt: "Discover",
      src: "/dashboard/discover.webp",
      label: "Discover",
      color: "text-daiet-orange",
    },
    {
      href: "/dashboard/chatbot",
      alt: "AI",
      src: "/dashboard/ai.webp",
      label: "AI",
      color: "text-daiet-orange",
    },
    {
      href: "/dashboard/profile",
      alt: "Profile",
      src: "/dashboard/profile.webp",
      label: "Profile",
      color: "text-daiet-orange",
    },
  ];

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="md:hidden fixed top-4 right-4 z-50">
        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="p-2 rounded-lg bg-daiet-cream shadow-lg"
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="md:hidden fixed inset-0 bg-black/30 z-40"
          >
            <div className="absolute top-20 right-4 bg-daiet-cream rounded-lg p-4 shadow-lg">
              <nav className="flex flex-col space-y-4">
                {menuItems.map((item, index) => (
                  <motion.div
                    key={item.href}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 20, opacity: 0 }}
                    transition={{
                      delay: index * 0.1,
                      duration: 0.3,
                      ease: "easeOut",
                    }}
                  >
                    <Link
                      href={item.href}
                      className={`flex items-center space-x-2 ${item.color} ${
                        pathname === item.href ? "opacity-100" : "opacity-60"
                      } hover:opacity-100`}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <Image
                        width={48}
                        height={48}
                        alt={item.alt}
                        src={item.src}
                        className="w-8 h-8 rounded-xl"
                      />
                      <span className="text-sm font-medium">{item.label}</span>
                    </Link>
                  </motion.div>
                ))}
              </nav>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:block w-24 bg-daiet-cream border-r border-gray-200 items-center mt-6 space-y-8 transition-all duration-300 relative overflow-hidden`}
      >
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className={`flex flex-col items-center space-y-6 cursor-pointer`}
        >
          <div>
            <Link href="/dashboard">
              <Image
                width={1024}
                height={1024}
                src="/logo.webp"
                alt="Logo"
                className="w-20 h-20 cursor-pointer"
              />
            </Link>
          </div>
          <nav className="flex flex-col items-center space-y-6 text-sm font-medium">
            {menuItems.map((item, index) => (
              <motion.div
                key={item.href}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  delay: index * 0.1 + 0.3,
                  duration: 0.3,
                  ease: "easeOut",
                }}
              >
                <Link
                  href={item.href}
                  className={`flex flex-col items-center ${item.color} ${
                    pathname === item.href ? "opacity-100" : "opacity-60"
                  } hover:opacity-100`}
                >
                  <Image
                    width={1024}
                    height={1024}
                    alt={item.alt}
                    src={item.src}
                    priority
                    className="w-12 h-12 mb-1 rounded-2xl"
                  />
                  <h3 className="text-daiet-orange">{item.label}</h3>
                </Link>
              </motion.div>
            ))}
          </nav>
        </motion.div>
      </aside>
    </>
  );
}

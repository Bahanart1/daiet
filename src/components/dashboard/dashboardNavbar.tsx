"use client";

import React, { useState } from "react";
import { User, Calendar, Home } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
export default function DashboardNavbar() {
  const pathname = usePathname();
  // Initialize activeTab based on current path
  const [activeTab, setActiveTab] = useState(
    pathname === "/dashboard" ? "" : pathname.split("/")[2] || ""
  );

  const navItems = [
    { id: "", label: "Discover", icon: Calendar, href: "/dashboard" },
    { id: "chatbot", label: "dAIet", icon: Home, href: "/dashboard/chatbot" },
    { id: "profile", label: "Profile", icon: User, href: "/dashboard/profile" },
  ];
  return (
    <nav className="bg-white/80 backdrop-blur-sm border-b border-[#A8D5BA]/20 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-[#F4A261] to-[#A8D5BA] bg-clip-text text-transparent">
              Daiet
            </div>
          </div>

          {/* Navigation */}
          <div className="flex space-x-1 bg-[#FAF4EF]/50 rounded-full p-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={() => {
                    setActiveTab(item.id);
                  }}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                    item.href === pathname || activeTab === item.id
                      ? "bg-white text-[#F4A261] shadow-sm"
                      : "text-gray-600 hover:text-[#F4A261] hover:bg-white/50"
                  }`}
                >
                  <motion.div
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <Icon size={16} />
                  </motion.div>
                  <motion.span
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="hidden sm:inline"
                  >
                    {item.label}
                  </motion.span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
}

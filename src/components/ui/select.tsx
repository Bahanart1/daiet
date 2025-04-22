"use client";

import { useState } from "react";

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

export function Select({
  value,
  onValueChange,
  children,
  className = "",
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-3 rounded-lg border border-gray-300 bg-white text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-daiet-orange"
      >
        {value || "Select an option"}
      </button>
      {isOpen && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg">
          {children}
        </div>
      )}
    </div>
  );
}

interface SelectItemProps {
  value: string;
  children: React.ReactNode;
}

export function SelectItem({ value, children }: SelectItemProps) {
  return (
    <button
      type="button"
      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100"
      onClick={() => {
        const event = new CustomEvent("select-item", { detail: value });
        window.dispatchEvent(event);
      }}
    >
      {children}
    </button>
  );
}
